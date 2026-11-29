import { describe, expect, it } from "vitest";
import {
  iconBase64,
  iconDataUrl,
  MAX_SYNCED_ICON_CHARS,
  MAX_SYNCED_ICONS_CHARS,
  referencedIconFiles,
  sanitizeCustomIcons,
  syncedIconMime,
} from "../electron/cloudIcons";

// Uploaded icons travelling with the account's workspace (issue #157).

const png = (base64 = "iVBORw0KGgo=") => `data:image/png;base64,${base64}`;

describe("syncedIconMime", () => {
  it("maps upload names to their type", () => {
    expect(syncedIconMime("1b2c-3d.png")).toBe("image/png");
    expect(syncedIconMime("a.JPG")).toBe("image/jpeg");
    expect(syncedIconMime("a.svg")).toBe("image/svg+xml");
  });

  it("refuses names that could leave the icon folder or aren't images", () => {
    expect(syncedIconMime("../evil.png")).toBeNull();
    expect(syncedIconMime("C:evil.png")).toBeNull();
    expect(syncedIconMime("a b.png")).toBeNull();
    expect(syncedIconMime("a.exe")).toBeNull();
    expect(syncedIconMime(".png")).toBeNull();
  });
});

describe("iconBase64 / iconDataUrl", () => {
  it("round-trips the bytes", () => {
    const url = iconDataUrl("a.png", "iVBORw0KGgo=");
    expect(url).toBe(png());
    expect(iconBase64("a.png", url)).toBe("iVBORw0KGgo=");
  });

  it("refuses a type that doesn't match the name, bad base64 or an oversized icon", () => {
    expect(iconBase64("a.jpg", png())).toBeNull();
    expect(iconBase64("a.png", "data:image/png;base64,<script>")).toBeNull();
    expect(iconBase64("a.png", png("A".repeat(MAX_SYNCED_ICON_CHARS)))).toBeNull();
    expect(iconBase64("a.png", 42)).toBeNull();
  });
});

describe("referencedIconFiles", () => {
  it("lists each uploaded file once, skipping built-in icons", () => {
    expect(
      referencedIconFiles([
        { icon: "custom:a.png" },
        { icon: "gmail.png" },
        { icon: "custom:a.png" },
        { icon: "custom:b.png" },
        {},
      ]),
    ).toEqual(["a.png", "b.png"]);
  });
});

describe("sanitizeCustomIcons", () => {
  it("keeps valid entries and drops the rest", () => {
    expect(sanitizeCustomIcons({ "a.png": png(), "b.png": "nope", "../c.png": png() })).toEqual({
      "a.png": png(),
    });
    expect(sanitizeCustomIcons(null)).toEqual({});
    expect(sanitizeCustomIcons([png()])).toEqual({});
  });

  it("keeps only referenced files when told which", () => {
    expect(sanitizeCustomIcons({ "a.png": png(), "b.png": png() }, ["b.png", "x.png"])).toEqual({
      "b.png": png(),
    });
  });

  it("ignores inherited keys", () => {
    expect(sanitizeCustomIcons({}, ["constructor", "toString"])).toEqual({});
  });

  it("stops adding icons past the total budget", () => {
    const big = png("A".repeat(MAX_SYNCED_ICON_CHARS - 40));
    const raw: Record<string, string> = {};
    const count = Math.ceil(MAX_SYNCED_ICONS_CHARS / big.length) + 2;
    for (let i = 0; i < count; i++) raw[`i${i}.png`] = big;
    const kept = sanitizeCustomIcons(raw);
    const total = Object.values(kept).reduce((n, v) => n + v.length, 0);
    expect(total).toBeLessThanOrEqual(MAX_SYNCED_ICONS_CHARS);
    expect(Object.keys(kept).length).toBe(Math.floor(MAX_SYNCED_ICONS_CHARS / big.length));
  });
});
