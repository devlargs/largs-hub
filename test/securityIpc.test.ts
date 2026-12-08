import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SecurityResult, SecurityState, SecurityUpdate } from "../electron/shared/types";
import { hashMasterPassword } from "../electron/masterPassword";
import { FIRST_BLOCK_MS } from "../electron/lockPolicy";

// The workspace lock's IPC handlers (ipc/security.ts), driven through fakes of
// ipcMain and the store (issue #111): nothing but unlock-app gets past the lock
// screen, turning the lock off needs the password, and wrong passwords are
// throttled in the main process.

type Handler = (event: unknown, ...args: unknown[]) => unknown;

const { handlers, storeData } = vi.hoisted(() => ({
  handlers: new Map<string, Handler>(),
  storeData: new Map<string, unknown>(),
}));

vi.mock("electron", () => ({
  ipcMain: {
    handle: (channel: string, handler: Handler) => handlers.set(channel, handler),
    on: () => undefined,
  },
  powerMonitor: { on: () => undefined },
}));

vi.mock("../electron/store", () => ({
  store: {
    get: (key: string) => storeData.get(key),
    set: (key: string, value: unknown) => storeData.set(key, value),
  },
}));

vi.mock("../electron/appOrigin", () => ({ isFromApp: () => true }));

const PASSWORD = "correct horse";
const credential = await hashMasterPassword(PASSWORD);

const call = <T>(channel: string, ...args: unknown[]) =>
  Promise.resolve(handlers.get(channel)!({}, ...args)) as Promise<T>;
const state = () => call<SecurityState>("get-security-state");

// A fresh module per test: the lock state lives in module scope.
async function register(options: { enabled: boolean; throttle?: unknown }) {
  handlers.clear();
  storeData.clear();
  storeData.set("securityControlsEnabled", options.enabled);
  storeData.set("masterPasswordCredential", credential);
  storeData.set("lockDelayMinutes", 10);
  storeData.set("unlockThrottle", options.throttle ?? { failures: 0, blockedUntil: null });
  vi.resetModules();
  const security = await import("../electron/ipc/security");
  lockedChanges.length = 0;
  security.registerSecurityIpc({
    getUiView: () => null,
    onLockedChanged: (locked) => lockedChanges.push(locked),
  });
  return security;
}

// Every value onLockedChanged was called with since the last register()
const lockedChanges: boolean[] = [];

beforeEach(() => {
  vi.useRealTimers();
});

describe("while locked", () => {
  // Security controls on at launch means the app starts locked.
  beforeEach(() => register({ enabled: true }));

  it("starts on the lock screen", async () => {
    expect((await state()).locked).toBe(true);
  });

  it("refuses to turn security controls off, even with the right password", async () => {
    const result = await call<SecurityUpdate>("set-security-enabled", false, PASSWORD);
    expect(result.ok).toBe(false);
    expect(result.state).toMatchObject({ enabled: true, locked: true });
    expect(storeData.get("securityControlsEnabled")).toBe(true);
  });

  it("refuses to change the lock delay", async () => {
    await call("set-lock-delay", 30);
    expect(storeData.get("lockDelayMinutes")).toBe(10);
  });

  it("refuses to switch automatic locking off", async () => {
    await call("set-auto-lock-disabled", true);
    expect(storeData.get("autoLockDisabled")).toBeUndefined();
  });

  it("refuses to change the password", async () => {
    const result = await call<SecurityResult>("set-master-password", {
      currentPassword: PASSWORD,
      password: "new password",
      confirm: "new password",
    });
    expect(result.ok).toBe(false);
    expect(storeData.get("masterPasswordCredential")).toBe(credential);
  });

  it("opens with the right password, and only that", async () => {
    expect((await call<SecurityResult>("unlock-app", "wrong one")).ok).toBe(false);
    expect((await state()).locked).toBe(true);
    expect((await call<SecurityResult>("unlock-app", PASSWORD)).ok).toBe(true);
    expect((await state()).locked).toBe(false);
  });
});

describe("turning security controls off", () => {
  beforeEach(async () => {
    await register({ enabled: true });
    await call("unlock-app", PASSWORD);
  });

  it("needs the current password", async () => {
    const missing = await call<SecurityUpdate>("set-security-enabled", false);
    expect(missing.ok).toBe(false);
    const wrong = await call<SecurityUpdate>("set-security-enabled", false, "nope");
    expect(wrong).toMatchObject({ ok: false, error: "That isn't your current password." });
    expect(storeData.get("securityControlsEnabled")).toBe(true);

    const right = await call<SecurityUpdate>("set-security-enabled", false, PASSWORD);
    expect(right.ok).toBe(true);
    expect(right.state.enabled).toBe(false);
  });

  it("removes the master password (issue #190)", async () => {
    await call("set-security-enabled", false, PASSWORD);
    expect(storeData.get("masterPasswordCredential")).toBeNull();
    expect(await state()).toMatchObject({ enabled: false, hasPassword: false });
  });

  it("keeps the password when the one entered is wrong", async () => {
    await call("set-security-enabled", false, "nope");
    expect(storeData.get("masterPasswordCredential")).toBe(credential);
  });

  it("can't be switched back on without a new password", async () => {
    await call("set-security-enabled", false, PASSWORD);
    const result = await call<SecurityUpdate>("set-security-enabled", true);
    expect(result).toMatchObject({ ok: false, state: { enabled: false } });
    expect(storeData.get("securityControlsEnabled")).toBe(false);
    expect(storeData.get("masterPasswordCredential")).toBeNull();
  });

  it("switching back on sets a new password, as the first time", async () => {
    await call("set-security-enabled", false, PASSWORD);
    const result = await call<SecurityResult>("set-master-password", {
      password: "brand new",
      confirm: "brand new",
    });
    expect(result.ok).toBe(true);
    expect(await state()).toMatchObject({ enabled: true, hasPassword: true, locked: false });
    expect((await call<SecurityUpdate>("set-security-enabled", false, PASSWORD)).ok).toBe(false);
    expect((await call<SecurityUpdate>("set-security-enabled", false, "brand new")).ok).toBe(true);
  });
});

describe("a password kept while the lock is off (before issue #190)", () => {
  it("is dropped at launch", async () => {
    await register({ enabled: false });
    expect(storeData.get("masterPasswordCredential")).toBeNull();
    expect((await state()).hasPassword).toBe(false);
  });

  it("is replaced by a new one without asking for it", async () => {
    await register({ enabled: false });
    storeData.set("masterPasswordCredential", credential);
    const result = await call<SecurityResult>("set-master-password", {
      password: "brand new",
      confirm: "brand new",
    });
    expect(result.ok).toBe(true);
    expect(storeData.get("masterPasswordCredential")).not.toBe(credential);
  });

  it("is dropped when it arrives from the account with the lock off", async () => {
    const security = await register({ enabled: false });
    storeData.set("masterPasswordCredential", credential);
    security.refreshLockOptions();
    expect(storeData.get("masterPasswordCredential")).toBeNull();
  });

  it("isn't touched while the lock is on", async () => {
    const security = await register({ enabled: true });
    security.refreshLockOptions();
    expect(storeData.get("masterPasswordCredential")).toBe(credential);
  });
});

describe("wrong-password throttle", () => {
  beforeEach(() => register({ enabled: true }));

  it("blocks after five wrong passwords and says how long for", async () => {
    for (let i = 0; i < 4; i++) {
      expect(await call<SecurityResult>("unlock-app", "wrong")).toEqual({
        ok: false,
        error: "Wrong password.",
      });
    }
    const fifth = await call<SecurityResult>("unlock-app", "wrong");
    expect(fifth.ok).toBe(false);
    expect(fifth.retryAfterMs).toBeGreaterThan(FIRST_BLOCK_MS - 1000);
    expect(fifth.error).toMatch(/Too many attempts/);
  });

  it("refuses even the right password while the wait runs", async () => {
    for (let i = 0; i < 5; i++) await call("unlock-app", "wrong");
    const result = await call<SecurityResult>("unlock-app", PASSWORD);
    expect(result.ok).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
    expect((await state()).locked).toBe(true);
  });

  it("survives a relaunch, since it's kept in the store", async () => {
    await register({
      enabled: true,
      throttle: { failures: 5, blockedUntil: Date.now() + FIRST_BLOCK_MS },
    });
    expect((await call<SecurityResult>("unlock-app", PASSWORD)).ok).toBe(false);
  });

  it("lets the right password in once the wait is over, and clears the count", async () => {
    await register({ enabled: true, throttle: { failures: 5, blockedUntil: Date.now() - 1 } });
    expect((await call<SecurityResult>("unlock-app", PASSWORD)).ok).toBe(true);
    expect(storeData.get("unlockThrottle")).toEqual({ failures: 0, blockedUntil: null });
  });

  it("checks one attempt at a time", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => call<SecurityResult>("unlock-app", "wrong")),
    );
    // Only one got as far as scrypt; the rest were turned away unchecked.
    expect((storeData.get("unlockThrottle") as { failures: number }).failures).toBe(1);
    expect(results.filter((r) => r.error === "Still checking the last attempt.")).toHaveLength(9);
  });
});

describe("don't lock automatically", () => {
  beforeEach(async () => {
    await register({ enabled: true });
    await call("unlock-app", PASSWORD);
  });

  it("is stored and reported once unlocked", async () => {
    const next = await call<SecurityState>("set-auto-lock-disabled", true);
    expect(next.autoLockDisabled).toBe(true);
    expect(storeData.get("autoLockDisabled")).toBe(true);
  });

  it("ignores anything but a boolean", async () => {
    await call("set-auto-lock-disabled", "yes");
    expect(storeData.get("autoLockDisabled")).toBeUndefined();
  });

  it("still lets the lock button lock", async () => {
    await call("set-auto-lock-disabled", true);
    expect((await call<SecurityState>("lock-now")).locked).toBe(true);
  });
});

describe("remote lock (the account is in use on another computer)", () => {
  const REMOTE = { deviceName: "Studio", platform: "darwin", since: 1 };

  it("locks with security controls off, and unlocks again", async () => {
    const security = await register({ enabled: false });
    expect((await state()).locked).toBe(false);
    security.setRemoteLock(REMOTE);
    expect(await state()).toMatchObject({ locked: true, remoteLock: REMOTE });
    expect(security.isWorkspaceLocked()).toBe(true);
    security.setRemoteLock(null);
    expect(await state()).toMatchObject({ locked: false, remoteLock: null });
    expect(lockedChanges).toEqual([true, false]);
  });

  it("isn't cleared by the master password", async () => {
    const security = await register({ enabled: true });
    security.setRemoteLock(REMOTE);
    const result = await call<SecurityResult>("unlock-app", PASSWORD);
    expect(result.ok).toBe(false);
    expect(await state()).toMatchObject({ locked: true, remoteLock: REMOTE });
  });

  it("leaves the password lock on when it clears", async () => {
    const security = await register({ enabled: true });
    security.setRemoteLock(REMOTE);
    security.setRemoteLock(null);
    expect(await state()).toMatchObject({ locked: true, remoteLock: null });
    // Locked the whole time: no hide/show flicker of the service views
    expect(lockedChanges).toEqual([true]);
    expect((await call<SecurityResult>("unlock-app", PASSWORD)).ok).toBe(true);
    expect((await state()).locked).toBe(false);
  });

  it("stays on when the password lock is unlocked first", async () => {
    const security = await register({ enabled: true });
    await call("unlock-app", PASSWORD);
    security.setRemoteLock(REMOTE);
    await call("lock-now");
    security.setRemoteLock(null);
    expect((await state()).locked).toBe(true);
  });

  it("refuses setting changes while it's on", async () => {
    const security = await register({ enabled: false });
    security.setRemoteLock(REMOTE);
    await call("set-lock-delay", 30);
    expect(storeData.get("lockDelayMinutes")).toBe(10);
    const result = await call<SecurityResult>("set-master-password", {
      password: "new password",
      confirm: "new password",
    });
    expect(result.ok).toBe(false);
  });
});
