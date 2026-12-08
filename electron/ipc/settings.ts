import { ipcMain, dialog, Menu, BrowserWindow, WebContentsView } from "electron";
import fs from "fs";
import { store } from "../store";
import { refreshPrivacyOverlays } from "../serviceViews";
import { syncTray } from "../tray";
import { isFromApp } from "../appOrigin";
import { applyLoginItem, readLoginItem } from "./loginItem";
import { refreshDevTools } from "../devTools";
import { sanitizePrivacyPattern, type PrivacyPatternId } from "../shared/privacyPatterns";
import {
  customIconsDir as iconsDir,
  resolveCustomIconPath as resolveIconPath,
  deleteCustomIconFile,
} from "../customIcons";

// IPC: app settings, download folder picker, custom icon storage, and
// the native settings menu.

interface SettingsIpcDeps {
  getMainWindow(): BrowserWindow | null;
  getUiView(): WebContentsView | null;
}

export function registerSettingsIpc(deps: SettingsIpcDeps) {
  // Settings
  ipcMain.handle("get-settings", () => {
    return {
      downloadFolder: store.get("downloadFolder"),
      wakeServicesAutomatically: store.get("wakeServicesAutomatically"),
      // What the OS will really do at sign-in, not the last value saved (#193)
      launchAtStartup: readLoginItem(store.get("launchAtStartup")),
      openFolderOnFinish: store.get("openFolderOnFinish"),
      openFileOnFinish: store.get("openFileOnFinish"),
      downloadAlertOnFinish: store.get("downloadAlertOnFinish"),
      hibernateInactiveMinutes: store.get("hibernateInactiveMinutes"),
      closeToTray: store.get("closeToTray"),
      minimizeToTray: store.get("minimizeToTray"),
      privacyCoverPercent: store.get("privacyCoverPercent"),
      privacyOpacity: store.get("privacyOpacity"),
      privacyHorizontalPercent: store.get("privacyHorizontalPercent"),
      privacyHorizontalOpacity: store.get("privacyHorizontalOpacity"),
      privacyPattern: sanitizePrivacyPattern(store.get("privacyPattern")),
      debugMode: store.get("debugMode"),
    };
  });

  // Changing stored settings is only for the app's own page (issue #112).
  ipcMain.handle("update-setting", (event, key: string, value: unknown) => {
    if (!isFromApp(event)) return;
    // A folder can only be chosen through the native picker below, which
    // stores it itself. Over IPC the only allowed value is "" (back to the
    // system default), so no page can quietly point every download elsewhere.
    if (key === "downloadFolder" && value === "") {
      store.set("downloadFolder", "");
    } else if (key === "wakeServicesAutomatically" && typeof value === "boolean") {
      store.set("wakeServicesAutomatically", value);
    } else if (key === "launchAtStartup" && typeof value === "boolean") {
      // Store (and sync) what the OS ended up with, so a registration that
      // didn't take shows as off (#193)
      applyLoginItem(value);
      store.set("launchAtStartup", readLoginItem(value));
    } else if (key === "openFolderOnFinish" && typeof value === "boolean") {
      store.set("openFolderOnFinish", value);
    } else if (key === "openFileOnFinish" && typeof value === "boolean") {
      store.set("openFileOnFinish", value);
    } else if (key === "downloadAlertOnFinish" && typeof value === "boolean") {
      store.set("downloadAlertOnFinish", value);
    } else if (
      key === "hibernateInactiveMinutes" &&
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0
    ) {
      store.set("hibernateInactiveMinutes", Math.floor(value));
    } else if ((key === "closeToTray" || key === "minimizeToTray") && typeof value === "boolean") {
      store.set(key, value);
      // Creates the tray when either is switched on, removes it when both go off.
      syncTray();
    } else if (key === "debugMode" && typeof value === "boolean") {
      store.set("debugMode", value);
      refreshDevTools(); // turning it off closes any DevTools left open
    } else if (
      key === "privacyCoverPercent" ||
      key === "privacyOpacity" ||
      key === "privacyHorizontalPercent" ||
      key === "privacyHorizontalOpacity"
    ) {
      if (typeof value !== "number" || !Number.isFinite(value)) return;
      store.set(key, Math.min(100, Math.max(0, Math.round(value))));
      refreshPrivacyOverlays();
    } else if (key === "privacyPattern") {
      // Only a known pattern id; anything else is ignored rather than stored
      if (sanitizePrivacyPattern(value) !== value) return;
      store.set("privacyPattern", value as PrivacyPatternId);
      refreshPrivacyOverlays();
    }
  });

  ipcMain.handle("select-download-folder", async (event) => {
    const mainWindow = deps.getMainWindow();
    if (!mainWindow || !isFromApp(event)) return null;
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openDirectory"],
      title: "Select Download Folder",
      defaultPath: store.get("downloadFolder") || undefined,
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    const folder = result.filePaths[0];
    store.set("downloadFolder", folder);
    return folder;
  });

  // Custom icons
  const customIconsDir = iconsDir();

  // Resolve a user-supplied icon file name to a path safely contained inside
  // customIconsDir. Returns null if the name would escape the directory.
  const resolveCustomIconPath = (fileName: unknown) => resolveIconPath(fileName, customIconsDir);

  const ICON_DATA_URL_RE =
    /^data:image\/(png|jpeg|gif|webp|svg\+xml|x-icon|vnd\.microsoft\.icon);base64,/;

  ipcMain.handle(
    "save-custom-icon",
    async (event, { fileName, dataUrl }: { fileName: string; dataUrl: string }) => {
      if (!isFromApp(event)) throw new Error("Not allowed");
      const filePath = resolveCustomIconPath(fileName);
      if (!filePath) throw new Error("Invalid icon file name");
      if (typeof dataUrl !== "string" || !ICON_DATA_URL_RE.test(dataUrl)) {
        throw new Error("Invalid icon data");
      }
      if (!fs.existsSync(customIconsDir)) {
        fs.mkdirSync(customIconsDir, { recursive: true });
      }
      const base64 = dataUrl.replace(ICON_DATA_URL_RE, "");
      fs.writeFileSync(filePath, Buffer.from(base64, "base64"));
      return filePath;
    },
  );

  ipcMain.handle("delete-custom-icon", async (event, fileName: string) => {
    if (!isFromApp(event)) return;
    deleteCustomIconFile(fileName);
  });

  // Native settings menu
  ipcMain.on("show-settings-menu", () => {
    const mainWindow = deps.getMainWindow();
    const uiView = deps.getUiView();
    if (!mainWindow || !uiView) return;
    const menu = Menu.buildFromTemplate([
      {
        label: "Check for Updates",
        click: () => {
          deps.getUiView()?.webContents.send("context-menu-action", {
            action: "show-update-page",
            serviceId: "",
          });
        },
      },
    ]);
    menu.popup({ window: mainWindow });
  });
}
