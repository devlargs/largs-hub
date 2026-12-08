import { store, Service } from "../store";
import {
  getServiceView,
  destroyServiceView,
  isWindowFocused,
  applyBlurToView,
  removeBlurFromView,
  applyPrivacyToView,
  removePrivacyFromView,
  applyServiceSound,
} from "../serviceViews";
import { clearNotificationCount } from "../notificationCounts";
import { stopAutomationForService } from "../messengerAutomation";
import { isDeviceAllowed } from "../servicePermissions";
import {
  applyServicePatch,
  nextBlurWhenInactive,
  nextCameraAllowed,
  nextEnabled,
  nextHidden,
  nextMicrophoneAllowed,
  nextMuted,
  nextNotificationsEnabled,
  nextPrivacyMode,
} from "../serviceFlags";

// --- Per-service flag toggles ------------------------------------------------
// Every per-service flag (enabled, muted, notifications, blur, privacy,
// microphone, camera) used to be written out twice — once as an IPC handler, once as a
// context-menu item — with near-identical copies of the same map/set/push, and
// the two copies had already drifted (issue #83). Each toggle here pairs the
// store patch with its live-view side effect, and both the IPC handlers and the
// native context menu (services.ts) call these, so the two paths can't drift.
//
// The store is re-read inside the patch rather than closed over: a native menu
// can sit open while the state underneath it changes, so a captured `service`
// goes stale. Every toggle returns the updated list, or null if the service is
// gone.

export function patchService(
  serviceId: string,
  patch: (service: Service) => Partial<Service>,
): Service[] | null {
  const updated = applyServicePatch(store.get("services"), serviceId, patch);
  if (!updated) return null;
  store.set("services", updated);
  return updated;
}

export function toggleEnabled(serviceId: string): Service[] | null {
  const updated = patchService(serviceId, nextEnabled);
  if (!updated) return null;
  // Disabling frees the view (and its badge) and ends the service's Messenger
  // automation; enabling just lets the view be recreated.
  if (updated.find((s) => s.id === serviceId)?.enabled === false) {
    stopAutomationForService(serviceId);
    destroyServiceView(serviceId, { clearCounts: true });
  }
  return updated;
}

// Hiding only takes the service out of the sidebar; its view keeps running.
// Its count stops showing (showsUnreadBadge), so drop the one already in the
// tray and taskbar / Dock total now. Unhiding needs nothing: the next poll
// reports the count again.
export function toggleHidden(serviceId: string): Service[] | null {
  const updated = patchService(serviceId, nextHidden);
  if (!updated) return null;
  if (updated.find((s) => s.id === serviceId)?.hidden) clearNotificationCount(serviceId);
  return updated;
}

export function unhideService(serviceId: string): Service[] | null {
  return patchService(serviceId, () => ({ hidden: false }));
}

export function toggleMute(serviceId: string): Service[] | null {
  const updated = patchService(serviceId, nextMuted);
  if (!updated) return null;
  // Page audio and the OS sound that comes with its notifications, no reload
  const view = getServiceView(serviceId);
  if (view) applyServiceSound(view, serviceId);
  return updated;
}

// Notifications off stops the count showing (showsUnreadBadge), but the flag
// is otherwise only read when a new count is reported, and a hibernated view
// never reports one. Drop the stored count now so the tray and the taskbar /
// Dock total lose it too, as hiding does (issue #185). Turning it back on
// needs nothing: the next reading reports the count again.
export function toggleNotifications(serviceId: string): Service[] | null {
  const updated = patchService(serviceId, nextNotificationsEnabled);
  if (!updated) return null;
  if (updated.find((s) => s.id === serviceId)?.notificationsEnabled === false) {
    clearNotificationCount(serviceId);
  }
  return updated;
}

function toggleBlurWhenInactive(serviceId: string): Service[] | null {
  const updated = patchService(serviceId, nextBlurWhenInactive);
  if (!updated) return null;
  const view = getServiceView(serviceId);
  if (!view || view.webContents.isDestroyed()) return updated;
  if (!updated.find((s) => s.id === serviceId)?.blurWhenInactive) {
    // Turning it off always clears the overlay, focused or not: one left over
    // from an earlier window blur would otherwise stay until a reload.
    removeBlurFromView(view);
  } else if (!isWindowFocused()) {
    // Turning it on only shows if the window is already unfocused.
    applyBlurToView(view);
  }
  return updated;
}

function togglePrivacyMode(serviceId: string): Service[] | null {
  const updated = patchService(serviceId, nextPrivacyMode);
  if (!updated) return null;
  const view = getServiceView(serviceId);
  if (view && !view.webContents.isDestroyed()) {
    if (updated.find((s) => s.id === serviceId)?.privacyMode) applyPrivacyToView(view);
    else removePrivacyFromView(view);
  }
  return updated;
}

// No live-view side effect for either device: the session's permission
// handlers read the flags on every request. A call already running keeps its
// devices until it ends; the next one is refused.
function toggleCameraAllowed(serviceId: string): Service[] | null {
  return patchService(serviceId, nextCameraAllowed);
}

function toggleMicrophoneAllowed(serviceId: string): Service[] | null {
  return patchService(serviceId, nextMicrophoneAllowed);
}

type MenuItem = Electron.MenuItemConstructorOptions;

// A checkbox item that flips one flag. `onChange` runs after the switch
// actually flipped, to push the new list to the renderer.
function flagItem(
  service: Service,
  onChange: () => void,
  label: string,
  checked: boolean,
  toggle: (serviceId: string) => Service[] | null,
): MenuItem {
  return {
    label,
    type: "checkbox",
    checked,
    click: () => {
      if (toggle(service.id)) onChange();
    },
  };
}

/** How the service's page is shown: Blur when inactive and Privacy mode. */
export function serviceDisplayMenuItems(service: Service, onChange: () => void): MenuItem[] {
  return [
    flagItem(
      service,
      onChange,
      "Blur when inactive",
      service.blurWhenInactive === true,
      toggleBlurWhenInactive,
    ),
    flagItem(service, onChange, "Privacy mode", service.privacyMode === true, togglePrivacyMode),
  ];
}

/**
 * What the service may do: Notifications, Sound, Microphone and Camera, under
 * a "Permissions" heading.
 */
export function servicePermissionMenuItems(service: Service, onChange: () => void): MenuItem[] {
  return [
    { label: "Permissions", enabled: false },
    flagItem(
      service,
      onChange,
      "Notifications",
      service.notificationsEnabled !== false,
      toggleNotifications,
    ),
    flagItem(service, onChange, "Sound", !service.muted, toggleMute),
    flagItem(
      service,
      onChange,
      "Microphone",
      isDeviceAllowed(service, "microphone"),
      toggleMicrophoneAllowed,
    ),
    flagItem(service, onChange, "Camera", isDeviceAllowed(service, "camera"), toggleCameraAllowed),
  ];
}
