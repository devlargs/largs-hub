import { describe, expect, it } from "vitest";
import {
  lastActiveServiceId,
  reorderServices,
  withAddedService,
  withUpdatedService,
} from "../electron/serviceList";
import type { Service } from "../electron/shared/types";

const service = (id: string, overrides: Partial<Service> = {}): Service => ({
  id,
  name: id.toUpperCase(),
  url: `https://${id}.example.com`,
  icon: "",
  color: "#888888",
  notificationCount: 0,
  ...overrides,
});

const a = service("a");
const b = service("b");
const c = service("c");

describe("withAddedService", () => {
  it("appends a new service without touching the original list", () => {
    const list = [a, b];
    expect(withAddedService(list, c)).toEqual([a, b, c]);
    expect(list).toEqual([a, b]);
  });

  it("refuses a duplicate id", () => {
    expect(withAddedService([a, b], service("a", { name: "Other" }))).toBeNull();
  });

  it("allows one YouTube service and refuses a second", () => {
    const yt = service("yt", { url: "https://www.youtube.com" });
    expect(withAddedService([a], yt)).toEqual([a, yt]);
    expect(withAddedService([a, yt], service("yt2", { url: "https://youtube.com/" }))).toBeNull();
  });

  it("still adds YouTube Music next to YouTube", () => {
    const yt = service("yt", { url: "https://www.youtube.com" });
    const music = service("music", { url: "https://music.youtube.com" });
    expect(withAddedService([yt], music)).toEqual([yt, music]);
  });
});

describe("withUpdatedService", () => {
  const yt = service("yt", { url: "https://www.youtube.com" });

  it("replaces the service in place", () => {
    const renamed = { ...b, name: "Renamed" };
    expect(withUpdatedService([a, b, c], renamed)).toEqual([a, renamed, c]);
  });

  it("refuses an unknown id", () => {
    expect(withUpdatedService([a], service("zz"))).toBeNull();
  });

  it("refuses pointing another service at YouTube when one exists", () => {
    expect(withUpdatedService([a, yt], { ...a, url: "https://m.youtube.com" })).toBeNull();
    expect(withUpdatedService([a], { ...a, url: "https://m.youtube.com" })).not.toBeNull();
  });

  it("lets the YouTube service itself be edited", () => {
    const renamed = { ...yt, name: "Videos", url: "https://youtube.com" };
    expect(withUpdatedService([a, yt], renamed)).toEqual([a, renamed]);
  });

  it("leaves an existing pair of YouTube services editable", () => {
    const yt2 = service("yt2", { url: "https://youtube.com" });
    const renamed = { ...yt2, name: "Second" };
    expect(withUpdatedService([yt, yt2], renamed)).toEqual([yt, renamed]);
  });
});

describe("reorderServices", () => {
  it("follows the given order", () => {
    expect(reorderServices([a, b, c], ["c", "a", "b"])).toEqual([c, a, b]);
  });

  it("skips unknown ids and drops services that aren't listed", () => {
    expect(reorderServices([a, b, c], ["b", "zzz", "a"])).toEqual([b, a]);
  });
});

describe("lastActiveServiceId", () => {
  it("reopens a service that still exists and is enabled", () => {
    expect(lastActiveServiceId("b", [a, b])).toBe("b");
  });

  it("falls back to nothing for a removed or disabled service", () => {
    expect(lastActiveServiceId("zzz", [a, b])).toBeNull();
    expect(lastActiveServiceId("b", [a, service("b", { enabled: false })])).toBeNull();
  });

  it("ignores a stored value that isn't an id", () => {
    expect(lastActiveServiceId(undefined, [a])).toBeNull();
    expect(lastActiveServiceId(42, [a])).toBeNull();
  });
});
