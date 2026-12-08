// The page half of the in-app floating YouTube player (floatingVideo.ts):
// pure, so it is unit-tested (test/floatingVideoScript.test.ts).
//
// The player is the YouTube view itself, shrunk by main to a small box inside
// the app window. This script makes the page show nothing but the video: the
// <video> goes into the top layer (a manual popover) and is styled to fill the
// viewport, so YouTube's inline sizes and any clipping ancestor can't affect
// it. A transparent popover above it is the drag surface and carries the hover
// controls. Everything is built with createElement/textContent: YouTube
// enforces Trusted Types, so innerHTML would throw.
//
// The page reports to main with console.debug lines carrying a per-float
// random token: the token alone for "Back to YouTube", the token plus
// ":closed" for the close button, and the token plus ":move:<dx>,<dy>" for a
// drag (screen CSS px, batched per animation frame). It runs in an isolated
// world, so the page can't read the token or forge the lines.

// A world id of our own, clear of Electron's (0 the page's, 999 the preload's)
// and the passcode offer's 1207.
export const FLOATING_VIDEO_WORLD_ID = 1208;

const FLOAT_ATTR = "data-largs-float";
const CONTROLS_ID = "__largs_float_controls";
const STYLE_ID = "__largs_float_style";
const CLOSED_SUFFIX = ":closed";
const MOVE_PREFIX = ":move:";

// A press that moves less than this is a click (play/pause), not a drag
export const DRAG_THRESHOLD_PX = 4;

const FLOAT_CSS = `
video[${FLOAT_ATTR}] {
  position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;
  max-width: none !important; max-height: none !important; margin: 0 !important; padding: 0 !important;
  border: 0 !important; transform: none !important; object-fit: contain !important;
  background: #000 !important; overflow: hidden !important;
}
video[${FLOAT_ATTR}]::backdrop, #${CONTROLS_ID}::backdrop { display: none !important; }
#${CONTROLS_ID} {
  position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;
  margin: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important;
  overflow: hidden !important; cursor: grab; font: 600 12px system-ui, sans-serif; user-select: none;
}
#${CONTROLS_ID}:active { cursor: grabbing; }
#${CONTROLS_ID} .largs-float-bar {
  position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-between;
  gap: 8px; padding: 8px; background: linear-gradient(rgba(0, 0, 0, 0.7), transparent);
  opacity: 0; transition: opacity 0.15s;
}
#${CONTROLS_ID}:hover .largs-float-bar { opacity: 1; }
#${CONTROLS_ID} button {
  all: unset; cursor: pointer; padding: 4px 10px; border-radius: 6px;
  background: rgba(30, 30, 46, 0.85); color: #cdd6f4; font: inherit;
}
#${CONTROLS_ID} button:hover { background: rgba(69, 71, 90, 0.95); }
`;

/**
 * Turns the page into the floating player. Returns true when the video is
 * floating (or already was), false when there was nothing playing to float.
 */
export function buildFloatVideoScript(token: string): string {
  return `
(() => {
  const TOKEN = ${JSON.stringify(token)};
  const video = document.querySelector("video.html5-main-video") || document.querySelector("video");
  if (!video || video.paused || video.ended || video.readyState < 2) return false;
  if (video.hasAttribute(${JSON.stringify(FLOAT_ATTR)})) return true;
  if (typeof video.showPopover !== "function") return false;

  const style = document.createElement("style");
  style.id = ${JSON.stringify(STYLE_ID)};
  style.textContent = ${JSON.stringify(FLOAT_CSS)};
  (document.head || document.documentElement).appendChild(style);

  const controls = document.createElement("div");
  controls.id = ${JSON.stringify(CONTROLS_ID)};
  controls.setAttribute("popover", "manual");
  const bar = document.createElement("div");
  bar.className = "largs-float-bar";
  const button = (label, title, onClick) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.title = title;
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  };
  bar.appendChild(button("\\u21A9 Back to YouTube", "Back to YouTube", () => console.debug(TOKEN)));
  bar.appendChild(
    button("\\u2715", "Close", () => {
      video.pause();
      console.debug(TOKEN + ${JSON.stringify(CLOSED_SUFFIX)});
    }),
  );
  controls.appendChild(bar);

  // Drag the player (main moves the view), or click to play/pause
  let press = null;
  let pending = { dx: 0, dy: 0 };
  let frame = 0;
  const flush = () => {
    frame = 0;
    if (!pending.dx && !pending.dy) return;
    console.debug(TOKEN + ${JSON.stringify(MOVE_PREFIX)} + pending.dx + "," + pending.dy);
    pending = { dx: 0, dy: 0 };
  };
  controls.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    controls.setPointerCapture(e.pointerId);
    press = { x: e.screenX, y: e.screenY, moved: 0 };
  });
  controls.addEventListener("pointermove", (e) => {
    if (!press) return;
    const dx = e.screenX - press.x;
    const dy = e.screenY - press.y;
    if (!dx && !dy) return;
    press.x = e.screenX;
    press.y = e.screenY;
    press.moved += Math.abs(dx) + Math.abs(dy);
    pending.dx += dx;
    pending.dy += dy;
    if (!frame) frame = requestAnimationFrame(flush);
  });
  const release = () => {
    if (!press) return;
    const click = press.moved < ${DRAG_THRESHOLD_PX};
    press = null;
    flush();
    if (click) {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    }
  };
  controls.addEventListener("pointerup", release);
  controls.addEventListener("pointercancel", () => {
    press = null;
    flush();
  });

  video.setAttribute(${JSON.stringify(FLOAT_ATTR)}, "");
  video.setAttribute("popover", "manual");
  (document.body || document.documentElement).appendChild(controls);
  try {
    video.showPopover();
    controls.showPopover();
  } catch {
    controls.remove();
    style.remove();
    video.removeAttribute("popover");
    video.removeAttribute(${JSON.stringify(FLOAT_ATTR)});
    return false;
  }
  return true;
})()
`;
}

/** Puts a floating video back into its page. Harmless when nothing floats. */
export const EXIT_FLOAT_SCRIPT = `
(() => {
  const controls = document.getElementById(${JSON.stringify(CONTROLS_ID)});
  if (controls) {
    try { controls.hidePopover(); } catch {}
    controls.remove();
  }
  const video = document.querySelector("video[${FLOAT_ATTR}]");
  if (video) {
    try { video.hidePopover(); } catch {}
    video.removeAttribute("popover");
    video.removeAttribute(${JSON.stringify(FLOAT_ATTR)});
  }
  document.getElementById(${JSON.stringify(STYLE_ID)})?.remove();
})()
`;

export type FloatReport =
  { kind: "back" } | { kind: "closed" } | { kind: "move"; dx: number; dy: number };

const NUMBER = /^-?\d+(\.\d+)?$/;

/** What a console line from the view reports about this float, if anything. */
export function parseFloatMessage(message: unknown, token: string | undefined): FloatReport | null {
  if (typeof message !== "string" || !token || !message.startsWith(token)) return null;
  const rest = message.slice(token.length);
  if (rest === "") return { kind: "back" };
  if (rest === CLOSED_SUFFIX) return { kind: "closed" };
  if (!rest.startsWith(MOVE_PREFIX)) return null;
  const parts = rest.slice(MOVE_PREFIX.length).split(",");
  if (parts.length !== 2 || !parts.every((p) => NUMBER.test(p))) return null;
  const [dx, dy] = parts.map(Number);
  return Number.isFinite(dx) && Number.isFinite(dy) ? { kind: "move", dx, dy } : null;
}
