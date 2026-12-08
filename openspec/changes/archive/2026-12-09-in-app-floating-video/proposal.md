# Proposal

## Why

The floating YouTube player is Chromium's system Picture-in-Picture window, so it floats over the desktop and every other app, outside the Largs Hub window (see the screenshot in the request: the video sits half over the wallpaper). The player should belong to the app: it should stay inside the app window and go away with it.

## What Changes

- **BREAKING (behaviour):** the floating player is no longer the system Picture-in-Picture window. It becomes an in-app player: a small 16:9 box in the bottom-right corner of the service area, drawn on top of whatever service (or Home) is on screen, and always inside the app window. Minimizing or covering the app window takes the player with it.
- The player can be dragged anywhere inside the service area, never past its edges. It stays inside when the window is resized, the find bar opens or the automation panel opens. It is not resizable.
- The player draws its own controls on hover: **Back to YouTube** (switches the app to YouTube, the old "back to tab") and **Close** (pauses the video and ends the float). A click on the video toggles play/pause.
- While an app dialog that hides service views is open (Settings, Add Service, …), the player hides too, and comes back when the dialog closes.
- Leaving YouTube during playback, returning to YouTube, locking, hibernation and teardown keep working as before.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `floating-video`: the player is in-app instead of an always-on-top system window; new requirements for staying inside the window, dragging, and hiding under app dialogs; "back to tab" and "close" now refer to the player's own buttons.

## Impact

- `electron/serviceViews/floatingVideo.ts`, `floatingVideoScript.ts` (page script rewritten: no `requestPictureInPicture`), a new pure `floatingPlayerLayout.ts`, `visibility.ts` (raise the floating view, hide it under dialogs), `layout.ts` (reposition on resize).
- Tests: `test/floatingVideoScript.test.ts` (+ snapshot), new `test/floatingPlayerLayout.test.ts`.
- Docs: `README.md` feature row, `CHANGELOG.md`, `website/index.html` if it describes the player.
- Windows and macOS alike; no IPC, preload or store changes.
