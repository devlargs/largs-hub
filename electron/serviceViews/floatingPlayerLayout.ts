// Where the in-app floating YouTube player sits (floatingVideo.ts). Pure, so
// it is unit-tested (test/floatingPlayerLayout.test.ts).
//
// The player is a 16:9 box inside the service pane (right of the sidebar,
// below the titlebar and find bar, left of the automation panel). Its position
// is kept as an offset from the pane's bottom-right corner, so it stays in its
// corner when the window is resized, and every position is clamped so the box
// never leaves the pane: the player belongs to the app window.

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Distance from the pane's right and bottom edges to the player's. */
export interface PlayerOffset {
  right: number;
  bottom: number;
}

export const PLAYER_MARGIN = 16;
export const PLAYER_MIN_WIDTH = 240;
export const PLAYER_MAX_WIDTH = 480;
const PLAYER_PANE_SHARE = 0.35;
const ASPECT = 16 / 9;

export const DEFAULT_PLAYER_OFFSET: PlayerOffset = { right: PLAYER_MARGIN, bottom: PLAYER_MARGIN };

/** The player's size for a pane: a share of its width, never bigger than the pane. */
export function playerSize(pane: Rect): { width: number; height: number } {
  let width = Math.min(
    PLAYER_MAX_WIDTH,
    Math.max(PLAYER_MIN_WIDTH, Math.round(pane.width * PLAYER_PANE_SHARE)),
  );
  width = Math.min(width, Math.max(0, pane.width));
  let height = Math.round(width / ASPECT);
  if (height > pane.height) {
    height = Math.max(0, pane.height);
    width = Math.round(height * ASPECT);
  }
  return { width, height };
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(0, max), Math.max(0, value));
}

/** An offset pulled back so the player fits inside the pane. */
export function clampPlayerOffset(pane: Rect, offset: PlayerOffset): PlayerOffset {
  const { width, height } = playerSize(pane);
  return {
    right: clamp(offset.right, pane.width - width),
    bottom: clamp(offset.bottom, pane.height - height),
  };
}

/** The player's bounds in window coordinates. */
export function playerBounds(pane: Rect, offset: PlayerOffset): Rect {
  const { width, height } = playerSize(pane);
  const { right, bottom } = clampPlayerOffset(pane, offset);
  return {
    x: Math.round(pane.x + pane.width - right - width),
    y: Math.round(pane.y + pane.height - bottom - height),
    width,
    height,
  };
}

/** The offset after dragging the player by (dx, dy), stopped at the pane's edges. */
export function movePlayer(pane: Rect, offset: PlayerOffset, dx: number, dy: number): PlayerOffset {
  return clampPlayerOffset(pane, { right: offset.right - dx, bottom: offset.bottom - dy });
}
