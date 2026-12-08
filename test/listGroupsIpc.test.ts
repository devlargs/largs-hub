import { beforeEach, describe, expect, it, vi } from "vitest";

// The saved message list handlers (ipc/listGroups.ts) refuse any sender that
// isn't the app's own page (issue #169).

type Handler = (event: unknown, ...args: unknown[]) => unknown;

const { handlers, storeData, origin } = vi.hoisted(() => ({
  handlers: new Map<string, Handler>(),
  storeData: new Map<string, unknown>(),
  origin: { fromApp: true },
}));

vi.mock("electron", () => ({
  ipcMain: { handle: (channel: string, handler: Handler) => handlers.set(channel, handler) },
}));
vi.mock("../electron/store", () => ({
  store: {
    get: (key: string) => storeData.get(key),
    set: (key: string, value: unknown) => storeData.set(key, value),
  },
}));
vi.mock("../electron/appOrigin", () => ({ isFromApp: () => origin.fromApp }));

const { registerListGroupsIpc } = await import("../electron/ipc/listGroups");
registerListGroupsIpc();

interface Result {
  ok: boolean;
  groups: { id: string; name: string }[];
}
const call = (channel: string, ...args: unknown[]) => handlers.get(channel)!({}, ...args) as Result;
const existing = { id: "g1", name: "Greetings", messages: ["hi"], createdAt: 1, updatedAt: 1 };
const stored = () => storeData.get("messageListGroups") as Result["groups"];

beforeEach(() => {
  storeData.set("messageListGroups", [existing]);
  origin.fromApp = true;
});

describe("from another page", () => {
  beforeEach(() => {
    origin.fromApp = false;
  });

  it("refuses to add a list", () => {
    const result = call("add-list-group", { id: "g2", name: "New", messages: ["yo"] });
    expect(result.ok).toBe(false);
    expect(stored().map((g) => g.id)).toEqual(["g1"]);
  });

  it("refuses to edit a list", () => {
    const result = call("update-list-group", { ...existing, name: "Renamed" });
    expect(result.ok).toBe(false);
    expect(stored()[0].name).toBe("Greetings");
  });

  it("refuses to remove a list", () => {
    const result = call("remove-list-group", "g1");
    expect(result.ok).toBe(false);
    expect(stored().map((g) => g.id)).toEqual(["g1"]);
  });
});

describe("from the app", () => {
  it("adds, edits and removes lists", () => {
    expect(call("add-list-group", { id: "g2", name: "New", messages: ["yo"] }).ok).toBe(true);
    expect(call("update-list-group", { ...existing, name: "Renamed" }).ok).toBe(true);
    expect(stored().find((g) => g.id === "g1")?.name).toBe("Renamed");
    expect(call("remove-list-group", "g1").ok).toBe(true);
    expect(stored().map((g) => g.id)).toEqual(["g2"]);
  });
});
