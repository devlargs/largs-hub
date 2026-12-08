# Proposal

## Why

The saved-passcode menu that opens when you click into a sign-in field only works when the field is in the top-level page. Sign-in forms inside an embedded frame (iframe), which embedded login widgets and many single sign-on pages use, never open it, because the focus-watching script runs in the top frame only (issue #200).

## What Changes

- The sign-in offer also watches login fields inside frames, same-origin and cross-origin, at any nesting depth.
- A field inside a frame is reported to the top frame through the frame chain, each level adding its frame's position, so the menu opens right under the field in the window.
- The rules are unchanged: same passcodes, once per field per page load, nothing while locked, in the background or for a service not on screen.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `passcodes`: the "Offer under sign-in fields" requirement now covers fields inside embedded frames.

## Impact

- `electron/serviceViews/passcodeOffer.ts` (injects into subframes as they load) and `electron/serviceViews/passcodeOfferScript.ts` (frame script, relay and position offsets).
- `test/passcodeOffer.test.ts`.
- Windows and macOS alike; no IPC, settings or dependency changes.
