import { describe, expect, it } from "vitest";
import { fitWindowBounds, type Rect } from "../electron/window/windowPlacement";

const primary: Rect = { x: 0, y: 0, width: 1920, height: 1040 }; // taskbar excluded
const right: Rect = { x: 1920, y: 0, width: 2560, height: 1400 };

describe("fitWindowBounds", () => {
  it("keeps a window that fits on a connected display", () => {
    const saved = { x: 2100, y: 100, width: 1200, height: 800 };
    expect(fitWindowBounds(saved, [primary, right], primary)).toEqual(saved);
  });

  it("centres on the primary display when the saved monitor is gone", () => {
    const saved = { x: 2100, y: 100, width: 1200, height: 800 };
    expect(fitWindowBounds(saved, [primary], primary)).toEqual({
      x: 360,
      y: 120,
      width: 1200,
      height: 800,
    });
  });

  it("clamps a size larger than the primary display when relocating", () => {
    const saved = { x: 2000, y: 50, width: 2400, height: 1300 };
    expect(fitWindowBounds(saved, [primary], primary)).toEqual({
      x: 0,
      y: 0,
      width: 1920,
      height: 1040,
    });
  });

  it("clamps an oversized (synced) size on screen and keeps it inside the work area", () => {
    const saved = { x: 100, y: 100, width: 2400, height: 1300 };
    expect(fitWindowBounds(saved, [primary], primary)).toEqual({
      x: 0,
      y: 0,
      width: 1920,
      height: 1040,
    });
  });

  it("keeps a window hanging a few pixels off the edge (Windows resize borders)", () => {
    const saved = { x: -7, y: -3, width: 1200, height: 800 };
    expect(fitWindowBounds(saved, [primary], primary)).toEqual(saved);
  });

  it("keeps a window the user left hanging off the side with its titlebar reachable", () => {
    const saved = { x: 1600, y: 200, width: 1200, height: 800 };
    expect(fitWindowBounds(saved, [primary], primary)).toEqual(saved);
  });

  it("relocates a window whose titlebar is only a sliver on screen", () => {
    const saved = { x: 1880, y: 200, width: 1200, height: 800 };
    expect(fitWindowBounds(saved, [primary], primary)).toEqual({
      x: 360,
      y: 120,
      width: 1200,
      height: 800,
    });
  });

  it("relocates a window whose titlebar is above the top of every display", () => {
    const saved = { x: 100, y: -500, width: 1200, height: 800 };
    expect(fitWindowBounds(saved, [primary], primary).y).toBe(120);
  });

  it("only clamps the size when no position was saved, leaving centring to Electron", () => {
    expect(fitWindowBounds({ width: 2400, height: 800 }, [primary], primary)).toEqual({
      width: 1920,
      height: 800,
    });
    expect(fitWindowBounds({ width: 1200, height: 800 }, [primary], primary)).toEqual({
      width: 1200,
      height: 800,
    });
  });

  it("uses a secondary display's work area, including negative coordinates", () => {
    const left: Rect = { x: -1280, y: 0, width: 1280, height: 984 };
    const saved = { x: -1500, y: 10, width: 1600, height: 1200 };
    expect(fitWindowBounds(saved, [primary, left], primary)).toEqual({
      x: -1280,
      y: 0,
      width: 1280,
      height: 984,
    });
  });

  it("respects a work area that starts below the macOS menu bar", () => {
    const mac: Rect = { x: 0, y: 25, width: 1512, height: 875 };
    const saved = { x: 2000, y: 0, width: 1200, height: 800 };
    expect(fitWindowBounds(saved, [mac], mac)).toEqual({ x: 156, y: 63, width: 1200, height: 800 });
  });
});
