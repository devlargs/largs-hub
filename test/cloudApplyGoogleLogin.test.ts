import { beforeEach, describe, expect, it, vi } from "vitest";

// A service that arrives through cloud sync starts with the latest Google login
// here, copied before the list is stored, like add-service does (issue #196).

const { storeData, calls } = vi.hoisted(() => ({
  storeData: new Map<string, unknown>(),
  calls: [] as string[],
}));

vi.mock("../electron/store", () => ({
  store: {
    get: (key: string) => storeData.get(key),
    set: (key: string, value: unknown) => {
      calls.push(`set:${key}`);
      storeData.set(key, value);
    },
  },
}));
vi.mock("../electron/cloudWorkspace", () => ({ SYNCED_KEYS: ["services"] }));
vi.mock("../electron/googleLoginShare", () => ({
  seedGoogleLogin: async (id: string) => {
    calls.push(`seed:${id}`);
  },
}));
vi.mock("../electron/serviceViews", () => ({
  applyServiceSound: () => {},
  destroyServiceView: () => {},
  getServiceView: () => undefined,
  getServiceZoom: () => 1,
  refreshPrivacyOverlays: () => {},
  wakeServiceView: (id: string) => calls.push(`wake:${id}`),
}));
vi.mock("../electron/tray", () => ({ syncTray: () => {} }));
vi.mock("../electron/ipc/services", () => ({ forgetRemovedService: async () => {} }));
vi.mock("../electron/ipc/security", () => ({ refreshLockOptions: () => {} }));
vi.mock("../electron/customIcons", () => ({
  customIconsDir: () => "",
  resolveCustomIconPath: () => null,
}));
vi.mock("../electron/customIconSync", () => ({ writeSyncedIcons: () => {} }));
vi.mock("../electron/iconCleanup", () => ({ customIconFileName: () => null }));
vi.mock("../electron/cloudDeviceSettings", () => ({ fromHomeRelative: () => "" }));
vi.mock("../electron/ipc/loginItem", () => ({ applyLoginItem: () => {} }));
vi.mock("../electron/devTools", () => ({ refreshDevTools: () => {} }));
vi.mock("../electron/automationRunner", () => ({ automationGate: { replaced: () => {} } }));

const { applyCloudWorkspace } = await import("../electron/cloudApply");

const gmail = { id: "gmail", name: "Gmail", url: "https://mail.google.com" };
const calendar = { id: "cal", name: "Calendar", url: "https://calendar.google.com" };

function workspace(services: object[]) {
  return {
    services,
    customIcons: [],
    windowSize: { width: 1200, height: 800 },
    downloadFolderInHome: null,
  } as never;
}

beforeEach(() => {
  calls.length = 0;
  storeData.clear();
  storeData.set("services", [gmail]);
  storeData.set("windowBounds", { width: 1200, height: 800 });
  storeData.set("wakeServicesAutomatically", true);
});

describe("applyCloudWorkspace and the Google login", () => {
  it("seeds a service new to this computer before the list is stored", async () => {
    await applyCloudWorkspace(workspace([gmail, calendar]));
    expect(calls).toEqual(["seed:cal", "set:services", "wake:cal"]);
  });

  it("leaves services that were already here alone", async () => {
    await applyCloudWorkspace(workspace([{ ...gmail, name: "Work mail" }]));
    expect(calls.filter((c) => c.startsWith("seed:"))).toEqual([]);
  });
});
