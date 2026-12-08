import { describe, expect, it } from "vitest";
import { isLoginItemOn, needsLoginItemRefresh } from "../electron/loginItemState";

describe("isLoginItemOn", () => {
  it("Windows: on only with our entry registered and not disabled in Task Manager", () => {
    expect(isLoginItemOn("win32", { openAtLogin: true, executableWillLaunchAtLogin: true })).toBe(
      true,
    );
    // Turned off in Task Manager / Settings → Apps → Startup
    expect(isLoginItemOn("win32", { openAtLogin: true, executableWillLaunchAtLogin: false })).toBe(
      false,
    );
    // Removed
    expect(isLoginItemOn("win32", { openAtLogin: false, executableWillLaunchAtLogin: false })).toBe(
      false,
    );
  });

  it("Windows: an older entry without the argument still counts while enabled", () => {
    expect(isLoginItemOn("win32", { openAtLogin: false, executableWillLaunchAtLogin: true })).toBe(
      true,
    );
  });

  it("macOS: goes by the login item's status when the system reports one", () => {
    expect(isLoginItemOn("darwin", { openAtLogin: true, status: "enabled" })).toBe(true);
    // Turned off in System Settings → Login Items, or awaiting approval
    expect(isLoginItemOn("darwin", { openAtLogin: true, status: "requires-approval" })).toBe(false);
    expect(isLoginItemOn("darwin", { openAtLogin: false, status: "not-registered" })).toBe(false);
    expect(isLoginItemOn("darwin", { openAtLogin: false, status: "not-found" })).toBe(false);
  });

  it("macOS: falls back to openAtLogin without a status", () => {
    expect(isLoginItemOn("darwin", { openAtLogin: true })).toBe(true);
    expect(isLoginItemOn("darwin", { openAtLogin: false })).toBe(false);
  });

  it("other platforms use openAtLogin", () => {
    expect(isLoginItemOn("linux", { openAtLogin: true })).toBe(true);
    expect(isLoginItemOn("linux", { openAtLogin: false })).toBe(false);
  });
});

describe("needsLoginItemRefresh", () => {
  it("upgrades an enabled entry that lacks the launched-at-login argument", () => {
    expect(needsLoginItemRefresh({ openAtLogin: false, executableWillLaunchAtLogin: true })).toBe(
      true,
    );
  });

  it("leaves an up-to-date entry alone", () => {
    expect(needsLoginItemRefresh({ openAtLogin: true, executableWillLaunchAtLogin: true })).toBe(
      false,
    );
  });

  it("never re-creates a removed entry or re-enables a disabled one", () => {
    expect(needsLoginItemRefresh({ openAtLogin: false, executableWillLaunchAtLogin: false })).toBe(
      false,
    );
    expect(needsLoginItemRefresh({ openAtLogin: true, executableWillLaunchAtLogin: false })).toBe(
      false,
    );
    expect(needsLoginItemRefresh({ openAtLogin: false })).toBe(false);
  });
});
