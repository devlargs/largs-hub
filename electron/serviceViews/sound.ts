import { WebContentsView } from "electron";
import { store } from "../store";
import { isPageAudioMuted, isSoundSilenced } from "../serviceFlags";
import { quietNotificationsScript } from "../quietNotifications";
import { playingThroughLock, serviceViews, viewState } from "./state";

// Whether a service view may make sound: not while its Sound switch is off,
// and not while the workspace is locked (views are suppressed exactly then).
// Silencing covers both the page's own audio (Messenger's chime, a ringing
// call) and the sound the OS plays with a native notification. Call windows
// are left alone, so a call already in progress keeps its audio, and so is the
// page audio of a YouTube video that was floating when the workspace locked.

const findService = (serviceId: string) => store.get("services").find((s) => s.id === serviceId);

export function isServiceSilenced(serviceId: string): boolean {
  return isSoundSilenced(findService(serviceId), viewState.viewsSuppressed);
}

export function isServiceAudioMuted(serviceId: string): boolean {
  return isPageAudioMuted(
    findService(serviceId),
    viewState.viewsSuppressed,
    playingThroughLock.has(serviceId),
  );
}

export function applyServiceSound(view: WebContentsView, serviceId: string) {
  if (view.webContents.isDestroyed()) return;
  const silent = isServiceSilenced(serviceId);
  view.webContents.setAudioMuted(isServiceAudioMuted(serviceId));
  // The notification half re-runs per document, without a reload
  view.webContents.executeJavaScript(quietNotificationsScript(silent), true).catch(() => {});
}

/** Re-apply every live view's sound, after the workspace locks or unlocks. */
export function applySoundToAllViews() {
  for (const [serviceId, view] of serviceViews) applyServiceSound(view, serviceId);
}
