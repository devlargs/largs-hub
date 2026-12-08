import "./macKeychain"; // first: Chromium switches must be set before anything else runs
import { app, BrowserWindow, net, session } from "electron";
import { pathToFileURL } from "url";
import { customIconsDir, resolveCustomIconPath, sweepOrphanedIcons } from "./customIcons";
import { store } from "./store";
import { showsUnreadBadge } from "./shared/types";
import { registerMessengerAutomation } from "./messengerAutomation";
import { registerUpdater } from "./updater";
import { registerServicesIpc } from "./ipc/services";
import { sweepOrphanedPartitions } from "./partitions";
import { isQuitting, isTrayAvailable, destroyTray, showMainWindow } from "./tray";
import { dockActivation } from "./window/dockActivation";
import { secondInstanceAction } from "./window/secondInstance";
import { installAppMenu } from "./devMode";
import { setDevToolsLocked } from "./devTools";
import { registerSettingsIpc } from "./ipc/settings";
import { registerSecurityIpc } from "./ipc/security";
import { registerCloudIpc } from "./ipc/cloud";
import { refreshLoginItem } from "./ipc/loginItem";
import { registerPasscodesIpc } from "./ipc/passcodes";
import { registerListGroupsIpc } from "./ipc/listGroups";
import { registerAutomationPrefsIpc } from "./ipc/automationPrefs";
import { addRecentEmoji, sanitizeRecentEmojis } from "./recentEmojis";
import { appUserModelId } from "./appUserModelId";
import { initDownloads } from "./downloads";
import { initNotificationCounts } from "./notificationCounts";
import {
  initServiceViews,
  getServiceView,
  setViewsSuppressed,
  monitorCallForAnswer,
  closeCallWindow,
  armAutomationCall,
  applyServiceSound,
  wakeServiceView,
  refreshAutomationThrottling,
} from "./serviceViews";
import {
  createWindow,
  getMainWindow,
  getUiView,
  openLinkPreview,
  closeLinkPreview,
  registerWindowIpc,
  shortcutHints,
} from "./window";

// Entry point: wires the modules together and runs the app lifecycle.
//   window/               the frameless window, UI layer, link preview, window IPC
//   store.ts              persistent state + stored-shape validation
//   serviceViews/         service view lifecycle, switching, hibernation
//   messengerAutomation/  Messenger automation scheduler + IPC
//   downloads.ts          per-session download handling + completion toast
//   notificationCounts.ts badge state, debounce, taskbar overlay
//   badge-adapters/       per-service unread-count extraction
//   updater/              GitHub release check + installer download
//   ipc/services.ts       service CRUD/toggles, plus serviceNavigation.ts and
//                         serviceContextMenu.ts (find, zoom, back/forward, menu)
//   ipc/settings.ts       settings, custom icons, settings menu
//   ipc/security.ts       workspace lock: master password + auto-lock timer,
//                         plus the remote lock (account in use elsewhere)
//   ipc/cloud.ts          cloud sync: workspace export/apply, change watcher
//   passcodes/            saved passcodes (OS-encrypted) + ipc/passcodes.ts

app.setName("Largs Hub");
// build.appId when installed, a separate ID from source (appUserModelId.ts)
app.setAppUserModelId(appUserModelId(app.isPackaged));

// --- Single instance -----------------------------------------------------------
//
// Only one copy runs per userData folder (issue #191): a second launch would
// share the settings file, the service partitions, the tray and the scheduled
// automations with the first. Requested after setName, which decides userData
// (the lock's key). A second copy quits before wiring anything; the first one
// brings its window forward instead.
if (app.requestSingleInstanceLock()) {
  wireModules();
  startLifecycle();
} else {
  app.quit();
}

// --- Module wiring -----------------------------------------------------------

function wireModules() {
  initNotificationCounts({
    getMainWindow,
    getUiView,
    showsBadge: (serviceId) =>
      showsUnreadBadge(store.get("services").find((s) => s.id === serviceId)),
  });

  initDownloads({ getMainWindow });

  initServiceViews({
    getMainWindow,
    getUiView,
    openLinkPreview,
    closeLinkPreview,
    onKeyInput: (input) => shortcutHints.handleInput(input),
  });

  registerServicesIpc({ getMainWindow, getUiView });
  registerSettingsIpc({ getMainWindow, getUiView });
  registerSecurityIpc({
    getUiView,
    onLockedChanged: (locked) => {
      setViewsSuppressed(locked);
      setDevToolsLocked(locked); // and closes any DevTools open on a page behind it
    },
  });
  registerCloudIpc({ getUiView });
  registerPasscodesIpc();
  registerListGroupsIpc();
  registerAutomationPrefsIpc();
  registerUpdater({ getMainWindow, getUiView });
  registerWindowIpc();

  // Messenger automation (scheduled/interval sends, call cycles) + WhatsApp call cycle
  registerMessengerAutomation({
    getServiceView: (serviceId) => getServiceView(serviceId),
    getServices: () => store.get("services"),
    getUiView,
    monitorCallForAnswer: (serviceId, timeoutMs) => monitorCallForAnswer(serviceId, timeoutMs),
    closeCallWindow: (serviceId) => closeCallWindow(serviceId),
    armAutomationCall: (serviceId) => armAutomationCall(serviceId),
    setCallAudioMuted: (serviceId, muted) => {
      const view = getServiceView(serviceId);
      if (!view || view.webContents.isDestroyed()) return;
      if (muted) view.webContents.setAudioMuted(true);
      else applyServiceSound(view, serviceId);
    },
    loadPersistedTasks: () => store.get("automationTasks"),
    savePersistedTasks: (tasks) => store.set("automationTasks", tasks),
    loadPersistedAutoStops: () => store.get("automationAutoStops"),
    savePersistedAutoStops: (autoStops) => store.set("automationAutoStops", autoStops),
    getServiceIds: () => store.get("services").map((s) => s.id),
    wakeServiceView: (serviceId) => wakeServiceView(serviceId),
    onTasksChanged: () => refreshAutomationThrottling(),
    getRecentEmojis: () => sanitizeRecentEmojis(store.get("recentEmojis")),
    recordRecentEmoji: (emoji) => {
      const updated = addRecentEmoji(store.get("recentEmojis"), emoji);
      store.set("recentEmojis", updated);
      return updated;
    },
  });
}

// --- App lifecycle -------------------------------------------------------------

function startLifecycle() {
  // Launched again (Start menu, shortcut, login item, `open -n`): the new copy
  // has already quit; show this one's window, or open one if it has none.
  app.on("second-instance", () => {
    if (secondInstanceAction(getMainWindow()) === "create") createWindow();
    else showMainWindow();
  });

  app.whenReady().then(() => {
    installAppMenu(); // no DevTools or reload in packaged builds (issue #111)
    // Windows: give an existing login item the launched-at-login argument
    refreshLoginItem(store.get("launchAtStartup"));
    // Serves uploaded service icons to the UI view.
    //
    // Registered on the *default* session rather than app-wide (issue #67).
    // Service views and the link preview each run in their own partition, so
    // the scheme simply doesn't exist for them — a hostile page inside a
    // service view can't reach this handler at all. The UI view is the only
    // thing on the default session, and the only caller that needs it.
    session.defaultSession.protocol.handle("custom-icon", (request) => {
      const requested = decodeURIComponent(request.url.replace(/^custom-icon:\/\//, ""));
      // Same containment check the IPC side uses — a name that resolves outside
      // custom-icons/ is refused rather than read off disk.
      const filePath = resolveCustomIconPath(requested, customIconsDir());
      if (!filePath) return new Response(null, { status: 404 });
      // pathToFileURL, not string concatenation: it escapes spaces, "#", and
      // Windows separators that would otherwise corrupt the URL.
      return net.fetch(pathToFileURL(filePath).toString());
    });

    // Reclaim session partitions left behind by services removed before removal
    // wiped them. Runs before any service view opens a session, so nothing being
    // deleted is in use.
    sweepOrphanedPartitions(store.get("services").map((s) => s.id));

    // Reclaim uploaded icons no service points at any more, including ones left
    // behind by versions that never cleaned up on replace or remove (issue #70).
    sweepOrphanedIcons(store.get("services"));

    createWindow();
  });

  app.on("window-all-closed", () => {
    // A tray-resident app has deliberately hidden its window; quitting here would
    // defeat the point (issue #90). The tray's own Quit sets the flag.
    if (isTrayAvailable() && !isQuitting()) return;
    if (process.platform !== "darwin") {
      app.quit();
    }
  });

  app.on("before-quit", () => {
    destroyTray();
  });

  // macOS Dock click: open a window if there is none, or bring back one hidden to
  // the menu bar by Close/Minimize to tray (issue #175).
  app.on("activate", () => {
    const action = dockActivation(getMainWindow());
    if (action === "create" && BrowserWindow.getAllWindows().length === 0) createWindow();
    else if (action === "show") showMainWindow();
  });
}
