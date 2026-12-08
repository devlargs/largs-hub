import { app } from "electron";
import { isLoginItemOn, needsLoginItemRefresh } from "../loginItemState";

// Launch at startup. On Windows the login item starts the app with an extra
// argument, so cloud sync can tell a launch at sign-in from one the user made
// (ipc/cloud.ts): a computer that starts Largs Hub at sign-in mustn't take the
// account's session from the one actually in use. macOS login items take no
// arguments (args is Windows-only in Electron), so there it's just the flag,
// and the launch is recognised by its timing instead (loginLaunch.ts).

export const LAUNCHED_AT_LOGIN_ARG = "--launched-at-login";

const loginItemOptions = () =>
  process.platform === "win32" ? { args: [LAUNCHED_AT_LOGIN_ARG] } : undefined;

export function applyLoginItem(openAtLogin: boolean): void {
  try {
    app.setLoginItemSettings({ openAtLogin, ...loginItemOptions() });
  } catch (error) {
    console.error("Failed to update the login item:", error);
  }
}

/**
 * Whether the OS will open Largs Hub at sign-in (issue #193): what Settings
 * shows, rather than the stored value, which a login item removed or turned
 * off outside the app leaves behind. Falls back to `fallback` if the system
 * can't be asked.
 */
export function readLoginItem(fallback: boolean): boolean {
  try {
    return isLoginItemOn(process.platform, app.getLoginItemSettings(loginItemOptions()));
  } catch (error) {
    console.error("Failed to read the login item:", error);
    return fallback;
  }
}

/**
 * Gives a login entry made before the argument existed the argument, at
 * launch. Windows only, and only for an installed build: from source,
 * process.execPath is the bare Electron binary, which would replace the
 * installed app's entry. An entry the user removed or turned off in Windows
 * settings is left alone (issue #193).
 */
export function refreshLoginItem(): void {
  if (process.platform !== "win32" || !app.isPackaged) return;
  try {
    if (needsLoginItemRefresh(app.getLoginItemSettings(loginItemOptions()))) applyLoginItem(true);
  } catch (error) {
    console.error("Failed to refresh the login item:", error);
  }
}
