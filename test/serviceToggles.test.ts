import { beforeEach, describe, expect, it, vi } from "vitest";

// Per-service toggles in ipc/serviceToggles.ts, driven through a fake store.
// Turning Notifications off has to drop the stored count from the taskbar /
// Dock and tray totals at once, as hiding does (issue #185).

const { storeData, clearNotificationCount } = vi.hoisted(() => ({
  storeData: new Map<string, unknown>(),
  clearNotificationCount: vi.fn(),
}));

vi.mock("electron", () => ({}));
vi.mock("../electron/store", () => ({
  store: {
    get: (key: string) => storeData.get(key),
    set: (key: string, value: unknown) => storeData.set(key, value),
  },
}));
vi.mock("../electron/serviceViews", () => ({}));
vi.mock("../electron/notificationCounts", () => ({ clearNotificationCount }));
vi.mock("../electron/messengerAutomation", () => ({}));

import { toggleHidden, toggleNotifications } from "../electron/ipc/serviceToggles";

function seed(service: Record<string, unknown>) {
  storeData.set("services", [
    { id: "gmail", name: "Gmail", url: "https://mail.google.com", ...service },
  ]);
}

describe("toggleNotifications", () => {
  beforeEach(() => {
    storeData.clear();
    clearNotificationCount.mockReset();
  });

  it("drops the stored count when Notifications goes off", () => {
    seed({ notificationsEnabled: true });
    const updated = toggleNotifications("gmail");
    expect(updated?.[0].notificationsEnabled).toBe(false);
    expect(clearNotificationCount).toHaveBeenCalledWith("gmail");
  });

  it("treats a missing flag as on, so the first toggle turns it off and clears", () => {
    seed({});
    toggleNotifications("gmail");
    expect(clearNotificationCount).toHaveBeenCalledWith("gmail");
  });

  it("leaves the count alone when Notifications comes back on", () => {
    seed({ notificationsEnabled: false });
    const updated = toggleNotifications("gmail");
    expect(updated?.[0].notificationsEnabled).toBe(true);
    expect(clearNotificationCount).not.toHaveBeenCalled();
  });

  it("does nothing for a service that is gone", () => {
    seed({});
    expect(toggleNotifications("missing")).toBeNull();
    expect(clearNotificationCount).not.toHaveBeenCalled();
  });
});

describe("toggleHidden", () => {
  beforeEach(() => {
    storeData.clear();
    clearNotificationCount.mockReset();
  });

  it("drops the stored count when the service is hidden", () => {
    seed({ hidden: false });
    toggleHidden("gmail");
    expect(clearNotificationCount).toHaveBeenCalledWith("gmail");
  });
});
