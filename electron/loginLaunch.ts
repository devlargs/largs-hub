// Whether macOS started the app at login (ipc/cloud.ts), so a Mac that starts
// Largs Hub at login never takes the account from the computer in use.
// Windows doesn't need this: its login item carries an argument (loginItem.ts).
// macOS login items can't, and the system's own "opened at login" flag
// (Electron's wasOpenedAtLogin) can be missing on macOS 13+, where login items
// go through SMAppService. So with Launch at startup on, a start within a few
// minutes of the session beginning counts too: the login item starts the app
// at every login and only one copy runs, so a start that early is the login
// item's. Pure (test/loginLaunch.test.ts).

export const LOGIN_LAUNCH_WINDOW_MS = 5 * 60_000;

const isTime = (value: number | null): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

/**
 * When the user's Mac session began: the later of the computer starting up
 * and the user logging in (which covers logging out and back in without a
 * restart). Null when neither is known.
 */
export function sessionStartedAt(times: {
  bootedAt: number | null;
  consoleOwnedAt: number | null;
}): number | null {
  const known = [times.bootedAt, times.consoleOwnedAt].filter(isTime);
  return known.length > 0 ? Math.max(...known) : null;
}

export function isMacLoginLaunch(params: {
  // macOS said so (wasOpenedAtLogin)
  reportedAtLogin: boolean;
  launchAtStartup: boolean;
  sessionStartedAt: number | null;
  appStartedAt: number;
}): boolean {
  if (params.reportedAtLogin) return true;
  if (!params.launchAtStartup || !isTime(params.sessionStartedAt)) return false;
  const sinceSessionStart = params.appStartedAt - params.sessionStartedAt;
  // Negative: the app was already running when this session began (switching
  // between users hands the console over), so it wasn't started by this login
  return sinceSessionStart >= 0 && sinceSessionStart <= LOGIN_LAUNCH_WINDOW_MS;
}
