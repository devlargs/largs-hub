import { describe, expect, it } from "vitest";
import {
  isMacLoginLaunch,
  LOGIN_LAUNCH_WINDOW_MS,
  sessionStartedAt,
} from "../electron/loginLaunch";

const MIN = 60_000;
const login = 1_000_000_000_000;

describe("sessionStartedAt", () => {
  it("takes the later of boot and the user's login (logging out and back in)", () => {
    expect(sessionStartedAt({ bootedAt: login - 60 * MIN, consoleOwnedAt: login })).toBe(login);
    expect(sessionStartedAt({ bootedAt: login, consoleOwnedAt: login - MIN })).toBe(login);
  });

  it("uses whichever is known", () => {
    expect(sessionStartedAt({ bootedAt: login, consoleOwnedAt: null })).toBe(login);
    expect(sessionStartedAt({ bootedAt: null, consoleOwnedAt: login })).toBe(login);
    expect(sessionStartedAt({ bootedAt: null, consoleOwnedAt: null })).toBeNull();
  });

  it("ignores values that aren't times", () => {
    expect(sessionStartedAt({ bootedAt: NaN, consoleOwnedAt: 0 })).toBeNull();
  });
});

describe("isMacLoginLaunch", () => {
  const base = {
    reportedAtLogin: false,
    launchAtStartup: true,
    sessionStartedAt: login,
    appStartedAt: login + 20_000,
  };

  it("counts a start just after login when macOS doesn't report it", () => {
    expect(isMacLoginLaunch(base)).toBe(true);
  });

  it("counts a start right at the end of the window", () => {
    expect(isMacLoginLaunch({ ...base, appStartedAt: login + LOGIN_LAUNCH_WINDOW_MS })).toBe(true);
  });

  it("doesn't count a start the user made later in the day", () => {
    expect(isMacLoginLaunch({ ...base, appStartedAt: login + 3 * 60 * MIN })).toBe(false);
  });

  it("doesn't count anything with Launch at startup off", () => {
    expect(isMacLoginLaunch({ ...base, launchAtStartup: false })).toBe(false);
  });

  it("doesn't count an app that was running before the session began (user switching)", () => {
    expect(isMacLoginLaunch({ ...base, appStartedAt: login - 10 * MIN })).toBe(false);
  });

  it("doesn't guess when the session start is unknown", () => {
    expect(isMacLoginLaunch({ ...base, sessionStartedAt: null })).toBe(false);
  });

  it("trusts macOS when it reports the login launch", () => {
    expect(
      isMacLoginLaunch({
        reportedAtLogin: true,
        launchAtStartup: false,
        sessionStartedAt: null,
        appStartedAt: login + 3 * 60 * MIN,
      }),
    ).toBe(true);
  });
});
