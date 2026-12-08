// Where the window opens at launch (issue #203). Pure, so it's unit-tested:
// create.ts feeds it the work areas from Electron's `screen` module, which on
// Windows and macOS are in DIPs (the units BrowserWindow takes) and exclude the
// taskbar, or the menu bar and Dock.
//
// The saved position is the last place the window was moved to, so after a
// monitor is unplugged (or the layout or resolution changes) it can point
// outside every screen. Neither OS reliably moves a frameless window back.
import { TITLEBAR_HEIGHT } from "../shared/layout";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SavedBounds {
  width: number;
  height: number;
  x?: number;
  y?: number;
}

// How much of the titlebar has to be on one display for the window to count as
// reachable: enough to grab and drag it. The slack keeps windows Windows itself
// puts a few pixels past the work area (its invisible resize borders, snapped
// windows) exactly where they are.
const MIN_VISIBLE_WIDTH = 100;
const MIN_VISIBLE_HEIGHT = TITLEBAR_HEIGHT / 2;

function overlap(a: Rect, b: Rect): { width: number; height: number } {
  return {
    width: Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)),
    height: Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)),
  };
}

/** The work area the window's titlebar is most on, if it's reachable on any. */
function displayFor(window: Rect, workAreas: Rect[]): Rect | null {
  const titlebar = { x: window.x, y: window.y, width: window.width, height: TITLEBAR_HEIGHT };
  let best: Rect | null = null;
  let bestArea = 0;
  for (const area of workAreas) {
    const { width, height } = overlap(titlebar, area);
    if (width < MIN_VISIBLE_WIDTH || height < MIN_VISIBLE_HEIGHT) continue;
    if (width * height > bestArea) {
      best = area;
      bestArea = width * height;
    }
  }
  return best;
}

const clampSize = (size: number, max: number) => Math.min(size, max);
const clampInto = (pos: number, size: number, start: number, length: number) =>
  Math.max(start, Math.min(pos, start + length - size));

/**
 * The bounds to open the window with. A window that is reachable keeps its
 * place; one that isn't is centred on the primary display. Either way its size
 * is capped at that display's work area (a size synced from a bigger screen
 * included), and a window that had to shrink is moved fully inside it. With no
 * saved position (first launch) only the size is capped and Electron centres it.
 */
export function fitWindowBounds(saved: SavedBounds, workAreas: Rect[], primary: Rect): SavedBounds {
  if (saved.x === undefined || saved.y === undefined) {
    return {
      width: clampSize(saved.width, primary.width),
      height: clampSize(saved.height, primary.height),
    };
  }

  const window: Rect = { x: saved.x, y: saved.y, width: saved.width, height: saved.height };
  const display = displayFor(window, workAreas);
  const area = display ?? primary;
  const width = clampSize(saved.width, area.width);
  const height = clampSize(saved.height, area.height);

  if (!display) {
    return {
      x: Math.round(area.x + (area.width - width) / 2),
      y: Math.round(area.y + (area.height - height) / 2),
      width,
      height,
    };
  }
  if (width === saved.width && height === saved.height) return window;
  return {
    x: clampInto(saved.x, width, area.x, area.width),
    y: clampInto(saved.y, height, area.y, area.height),
    width,
    height,
  };
}
