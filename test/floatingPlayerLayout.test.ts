import { describe, expect, it } from "vitest";
import {
  DEFAULT_PLAYER_OFFSET,
  PLAYER_MARGIN,
  PLAYER_MAX_WIDTH,
  PLAYER_MIN_WIDTH,
  movePlayer,
  playerBounds,
  playerSize,
  type Rect,
} from "../electron/serviceViews/floatingPlayerLayout";

const pane: Rect = { x: 64, y: 40, width: 1000, height: 700 };

const inside = (r: Rect, p: Rect) =>
  r.x >= p.x && r.y >= p.y && r.x + r.width <= p.x + p.width && r.y + r.height <= p.y + p.height;

describe("playerSize", () => {
  it("is a 16:9 share of the pane width", () => {
    expect(playerSize(pane)).toEqual({ width: 350, height: 197 });
  });

  it("stays between the minimum and maximum width", () => {
    expect(playerSize({ ...pane, width: 400 }).width).toBe(PLAYER_MIN_WIDTH);
    expect(playerSize({ ...pane, width: 4000 }).width).toBe(PLAYER_MAX_WIDTH);
  });

  it("never outgrows a tiny pane", () => {
    const tiny = { x: 0, y: 0, width: 150, height: 60 };
    const size = playerSize(tiny);
    expect(size.width).toBeLessThanOrEqual(150);
    expect(size.height).toBeLessThanOrEqual(60);
  });

  it("is empty for an empty pane", () => {
    expect(playerSize({ x: 0, y: 0, width: 0, height: 0 })).toEqual({ width: 0, height: 0 });
  });
});

describe("playerBounds", () => {
  it("starts in the bottom-right corner, a margin in", () => {
    const b = playerBounds(pane, DEFAULT_PLAYER_OFFSET);
    expect(b.x + b.width).toBe(pane.x + pane.width - PLAYER_MARGIN);
    expect(b.y + b.height).toBe(pane.y + pane.height - PLAYER_MARGIN);
  });

  it("stays inside the pane when the window shrinks", () => {
    const offset = { right: 600, bottom: 450 };
    const small = { x: 64, y: 40, width: 500, height: 300 };
    expect(inside(playerBounds(small, offset), small)).toBe(true);
  });
});

describe("movePlayer", () => {
  it("follows the drag", () => {
    expect(movePlayer(pane, DEFAULT_PLAYER_OFFSET, -100, -50)).toEqual({ right: 116, bottom: 66 });
  });

  it("stops at the pane's left and top edges", () => {
    const moved = movePlayer(pane, DEFAULT_PLAYER_OFFSET, -5000, -5000);
    const b = playerBounds(pane, moved);
    expect(b.x).toBe(pane.x);
    expect(b.y).toBe(pane.y);
  });

  it("stops at the pane's right and bottom edges", () => {
    const moved = movePlayer(pane, DEFAULT_PLAYER_OFFSET, 5000, 5000);
    expect(moved).toEqual({ right: 0, bottom: 0 });
    expect(inside(playerBounds(pane, moved), pane)).toBe(true);
  });
});
