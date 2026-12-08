import type { Passcode } from "../shared/types";

// The page half of the automatic passcode offer (passcodeOffer.ts): pure, so
// it is unit-tested (test/passcodeOffer.test.ts).
//
// Service views have no preload, so the page can't call main directly. The
// top frame's script runs in an isolated world (the page can't see its
// variables or its console) and reports a focused login field with a
// console.debug line that starts with a per-load random token. Main listens for
// that line.
//
// A sign-in form inside an iframe (issue #200) gets the frame script instead.
// Electron can only run it in the frame page's own world, so it holds no token:
// it posts the field up to its parent window, and every frame on the way (and
// the top one) takes such a report only from one of its own <iframe>/<frame>
// elements, adds that element's position and passes it on, so the top frame
// reports where the field is in the whole page. A page or frame that forged a
// report (or a token line) could at most pop the menu: it lists names, and a
// passcode is only decrypted and typed when you click an item, into the field
// that has focus, as the right-click "Fill passcode" already allows anywhere.

// A world id of our own, clear of Electron's (0 is the page's, 999 is the
// preload's) and of the other scripts in this app, which run in the page's world.
export const PASSCODE_OFFER_WORLD_ID = 1207;

// The key a frame's postMessage report carries
const FRAME_REPORT_KEY = "__largsPasscodeField";

export type LoginFieldKind = "password" | "username";

export interface LoginFieldFocus {
  kind: LoginFieldKind;
  // The field's bottom-left corner, in CSS pixels from the page's top-left
  x: number;
  y: number;
}

/**
 * Watches this document for login fields and relays the ones child frames
 * report, handing each to `report(kind, x, y)` (x/y from this frame's
 * viewport). Each field is reported once per page load: a field focused again
 * (after the menu closes, or when the window regains focus) doesn't reopen
 * the menu.
 */
function loginFieldWatcher(report: string): string {
  return `
(() => {
  if (window.__largsPasscodeOffer) return;
  window.__largsPasscodeOffer = true;
  const KEY = ${JSON.stringify(FRAME_REPORT_KEY)};
  const report = ${report};
  const offered = new WeakSet();
  const USERNAME_HINT = /user|email|e-mail|login|phone|mobile|account/i;
  const usable = (el) =>
    el instanceof HTMLInputElement && !el.disabled && !el.readOnly && el.offsetParent !== null;
  const kindOf = (el) => {
    if (!usable(el)) return null;
    const type = (el.type || "text").toLowerCase();
    if (type === "password") return "password";
    if (type !== "text" && type !== "email" && type !== "tel") return null;
    const hints = [el.autocomplete, el.name, el.id, el.getAttribute("aria-label"), el.placeholder]
      .filter(Boolean)
      .join(" ");
    if (!USERNAME_HINT.test(hints)) return null;
    // Only next to a password field: a search box or a chat input never offers
    const scope = el.form || document;
    return scope.querySelector('input[type="password"]') ? "username" : null;
  };
  document.addEventListener(
    "focusin",
    (event) => {
      const el = event.target;
      const kind = kindOf(el);
      if (!kind || offered.has(el)) return;
      offered.add(el);
      const rect = el.getBoundingClientRect();
      report(kind, rect.left, rect.bottom);
    },
    true,
  );
  const coordinate = (value) =>
    typeof value === "number" && Number.isFinite(value) && Math.abs(value) < 100000;
  // Where a frame element's page starts in this frame's viewport: past its
  // border and padding
  const frameOffset = (frame) => {
    const rect = frame.getBoundingClientRect();
    const style = getComputedStyle(frame);
    return {
      x: rect.left + frame.clientLeft + (parseFloat(style.paddingLeft) || 0),
      y: rect.top + frame.clientTop + (parseFloat(style.paddingTop) || 0),
    };
  };
  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data || typeof data !== "object" || data[KEY] !== 1) return;
    const { kind, x, y } = data;
    if ((kind !== "password" && kind !== "username") || !coordinate(x) || !coordinate(y)) return;
    // Only from a frame of this document: not this window, not a stranger
    const frame = Array.from(document.querySelectorAll("iframe, frame")).find(
      (el) => el.contentWindow === event.source,
    );
    if (!frame) return;
    const offset = frameOffset(frame);
    report(kind, x + offset.x, y + offset.y);
  });
})();
`;
}

/** The top frame's isolated-world script: reports with the token. */
export function buildPasscodeOfferScript(token: string): string {
  return loginFieldWatcher(
    `(kind, x, y) => console.debug(${JSON.stringify(token)} + JSON.stringify({ kind, x, y }))`,
  );
}

/** The script for every subframe: passes each field up to its parent. */
export function buildPasscodeOfferFrameScript(): string {
  return loginFieldWatcher(
    `(kind, x, y) => { if (window.parent !== window) window.parent.postMessage({ [KEY]: 1, kind, x, y }, "*"); }`,
  );
}

const isCoordinate = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && Math.abs(value) < 100_000;

/** The field a console line reports, or null when it isn't one of ours. */
export function parseLoginFieldFocus(message: string, token: string): LoginFieldFocus | null {
  if (!token || !message.startsWith(token)) return null;
  let data: unknown;
  try {
    data = JSON.parse(message.slice(token.length));
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const { kind, x, y } = data as Record<string, unknown>;
  if (kind !== "password" && kind !== "username") return null;
  if (!isCoordinate(x) || !isCoordinate(y)) return null;
  return { kind, x, y };
}

/**
 * Which saved passcodes a focused field offers: the ones tied to this service
 * or to another service on the same site (`related`, from passcodeSites.ts), so
 * a renamed or duplicated service still offers them (issue #155). A passcode
 * saved for every service stays in the right-click menu, so it doesn't pop up
 * on every login page in every service. A username field offers only the
 * entries that have a username. This service's own come first, then by name.
 */
export function passcodesToOffer<T extends Passcode>(
  passcodes: readonly T[],
  serviceId: string,
  kind: LoginFieldKind,
  related: ReadonlySet<string> = new Set([serviceId]),
): T[] {
  return passcodes
    .filter(
      (p) =>
        p.serviceId !== null &&
        (p.serviceId === serviceId || related.has(p.serviceId)) &&
        (kind === "password" || p.username !== ""),
    )
    .sort(
      (a, b) =>
        Number(b.serviceId === serviceId) - Number(a.serviceId === serviceId) ||
        a.label.localeCompare(b.label, undefined, { sensitivity: "base" }),
    );
}

/** Where the menu opens, in window coordinates: just under the field. */
export function offerMenuPosition(
  focus: LoginFieldFocus,
  viewBounds: { x: number; y: number; width: number; height: number },
  zoomFactor: number,
): { x: number; y: number } {
  const zoom = Number.isFinite(zoomFactor) && zoomFactor > 0 ? zoomFactor : 1;
  const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0));
  return {
    x: Math.round(viewBounds.x + clamp(focus.x * zoom, viewBounds.width)),
    y: Math.round(viewBounds.y + clamp(focus.y * zoom + 2, viewBounds.height)),
  };
}
