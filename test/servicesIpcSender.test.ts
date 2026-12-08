import { beforeEach, describe, expect, it, vi } from "vitest";

// The service-list handlers in ipc/services.ts refuse any sender that isn't the
// app's own page (issues #112, #169), driven through a fake ipcMain and store.

type Handler = (event: unknown, ...args: unknown[]) => unknown;

const { handlers, storeData, origin, toggles } = vi.hoisted(() => ({
  handlers: new Map<string, Handler>(),
  storeData: new Map<string, unknown>(),
  origin: { fromApp: true },
  toggles: {
    toggleMute: vi.fn(),
    toggleEnabled: vi.fn(),
    toggleNotifications: vi.fn(),
    unhideService: vi.fn(),
  },
}));

vi.mock("electron", () => ({
  ipcMain: {
    handle: (channel: string, handler: Handler) => handlers.set(channel, handler),
    on: (channel: string, handler: Handler) => handlers.set(channel, handler),
  },
}));
vi.mock("../electron/store", () => ({
  store: {
    get: (key: string) => storeData.get(key),
    set: (key: string, value: unknown) => storeData.set(key, value),
  },
  sanitizeService: (s: unknown) => s,
}));
vi.mock("../electron/appOrigin", () => ({ isFromApp: () => origin.fromApp }));
vi.mock("../electron/serviceViews", () => ({}));
vi.mock("../electron/notificationCounts", () => ({}));
vi.mock("../electron/partitions", () => ({}));
vi.mock("../electron/customIcons", () => ({}));
vi.mock("../electron/messengerAutomation", () => ({}));
vi.mock("../electron/passcodes", () => ({}));
vi.mock("../electron/googleLoginShare", () => ({}));
vi.mock("../electron/ipc/serviceToggles", () => toggles);
vi.mock("../electron/ipc/serviceNavigation", () => ({ registerServiceNavigationIpc: () => {} }));
vi.mock("../electron/ipc/automationPrefs", () => ({}));
vi.mock("../electron/ipc/serviceContextMenu", () => ({ registerServiceContextMenuIpc: () => {} }));

const { registerServicesIpc } = await import("../electron/ipc/services");
registerServicesIpc({ getMainWindow: () => null, getUiView: () => null });

const services = [
  { id: "a", name: "A" },
  { id: "b", name: "B" },
];
const call = (channel: string, ...args: unknown[]) => handlers.get(channel)!({}, ...args);

beforeEach(() => {
  storeData.set("services", services);
  origin.fromApp = true;
  Object.values(toggles).forEach((fn) => fn.mockReset());
});

describe("from another page", () => {
  beforeEach(() => {
    origin.fromApp = false;
  });

  it("refuses to reorder services", () => {
    expect(call("reorder-services", ["b", "a"])).toBe(services);
    expect(storeData.get("services")).toBe(services);
  });

  it.each([
    ["toggle-mute-service", "toggleMute"],
    ["toggle-service-enabled", "toggleEnabled"],
    ["toggle-service-notifications", "toggleNotifications"],
  ] as const)("refuses %s", (channel, fn) => {
    expect(call(channel, "a")).toBe(services);
    expect(toggles[fn]).not.toHaveBeenCalled();
  });
});

describe("from the app", () => {
  it("reorders services", () => {
    const result = call("reorder-services", ["b", "a"]) as { id: string }[];
    expect(result.map((s) => s.id)).toEqual(["b", "a"]);
    expect(storeData.get("services")).toBe(result);
  });

  it.each([
    ["toggle-mute-service", "toggleMute"],
    ["toggle-service-enabled", "toggleEnabled"],
    ["toggle-service-notifications", "toggleNotifications"],
  ] as const)("runs %s", (channel, fn) => {
    const toggled = [{ id: "a", name: "A", muted: true }];
    toggles[fn].mockReturnValue(toggled);
    expect(call(channel, "a")).toBe(toggled);
    expect(toggles[fn]).toHaveBeenCalledWith("a");
  });
});
