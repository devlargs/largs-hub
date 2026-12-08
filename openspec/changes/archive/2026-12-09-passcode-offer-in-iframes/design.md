# Design

## Context

The offer script runs in an isolated world of the top frame (`executeJavaScriptInIsolatedWorld` on `dom-ready`), so the page can't read the per-load token it prints with `console.debug`; main reacts only to that tokenised line. Electron 45's `WebFrameMain` has `executeJavaScript` (page world) but no isolated-world variant, and its reported coordinates would be relative to the frame's own viewport.

## Goals / Non-Goals

**Goals:** fields in same-origin and cross-origin frames, any nesting depth, menu placed under the field.

**Non-Goals:** CSS transforms or scaling applied to an iframe element (the offset ignores them); frames whose own document is hidden.

## Decisions

- **Frame script in the page world, relaying with `postMessage`.** Main injects a small script with `frame.executeJavaScript` into every subframe on its `dom-ready` (`frame-created`, plus a sweep of `mainFrame.framesInSubtree` on the top frame's `dom-ready`). It detects login fields with the same rules and posts `{kind, x, y}` to its parent. Every frame that has the script (subframes and the top) accepts a report only from one of its own `<iframe>`/`<frame>` elements' windows, adds that element's content-box offset (rect + border + padding) and passes it up; the top frame's isolated-world script then prints the tokenised line as before. The token never leaves the top frame's isolated world.
  - _Alternative: CDP_ `Page.createIsolatedWorld` / `Target.setAutoAttach` per out-of-process frame. Keeps every frame isolated but needs flattened sessions for each OOPIF and the debugger, which `chromeIdentity.ts` already notes can be unavailable while DevTools holds it. Rejected as too fragile.
  - _Alternative: inject the token into each frame and accept console lines from `details.frame`._ Puts the token in a page world, and main still can't place the menu without asking each parent where the frame is. Rejected.
  - _Alternative: compute offsets in main via `frame.parent.executeJavaScript`._ No reliable way to map a `WebFrameMain` to its `<iframe>` element cross-origin. Rejected.
- **Pure, tested builders.** The frame script, the relay snippet and the offset maths live in `passcodeOfferScript.ts`; they are exercised by running the scripts against a fake nested-frame DOM in `test/passcodeOfferFrames.test.ts`.

## Risks / Trade-offs

- [A page or any frame can post a forged report] → It can at most pop the menu, which lists names only; a passcode is decrypted and typed only on a click, into the focused field, exactly as the right-click "Fill passcode" already allows on any editable field. Reports are accepted only from a child frame's window, so the top page can't post one to itself, and the menu stays clamped inside the view. Recorded in the script's comment.
- [A frame script is visible to the frame's page] → It holds no secret.
- [A frame reports before the top script is in place] → The top script is injected on the main frame's `dom-ready`, normally before iframes finish loading; a report arriving earlier is lost and that field is offered the next time the page loads, like a field focused before `dom-ready` today.
