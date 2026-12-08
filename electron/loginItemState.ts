// What the OS says about Launch at startup's login item (issue #193), so
// Settings shows whether the system will really open Largs Hub at sign-in
// rather than the last value the app saved. Pure (test/loginItemState.test.ts);
// ipc/loginItem.ts reads app.getLoginItemSettings() and passes it in.

export interface LoginItemReport {
  // Windows: a Run entry with this path and the launched-at-login argument.
  // macOS: the login item is registered.
  openAtLogin: boolean;
  // Windows: a Run entry for this executable, with any arguments, that isn't
  // turned off in Task Manager / Settings → Apps → Startup.
  executableWillLaunchAtLogin?: boolean;
  // macOS 13+ (SMAppService): "requires-approval" when the user turned it off
  // in System Settings → Login Items or hasn't approved it yet.
  status?: string;
}

export function isLoginItemOn(platform: NodeJS.Platform, report: LoginItemReport): boolean {
  if (platform === "win32") {
    // An entry from before the argument existed still launches the app
    return report.executableWillLaunchAtLogin ?? report.openAtLogin;
  }
  if (platform === "darwin" && report.status !== undefined) return report.status === "enabled";
  return report.openAtLogin;
}

/**
 * Windows: an enabled entry that lacks the launched-at-login argument (made by
 * an older version) gets it. A removed entry stays removed and one turned off
 * in Task Manager stays off.
 */
export function needsLoginItemRefresh(report: LoginItemReport): boolean {
  return report.executableWillLaunchAtLogin === true && !report.openAtLogin;
}
