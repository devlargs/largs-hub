# Proposal

## Why

The download alert floats above every app and only follows the main window out of sight on a minimize. Closing the window to the tray, or the tray menu's "Hide window", hides the window without minimizing it, so the alert stays on screen by itself, and a download that finishes while the window is in the tray pops a new alert over the desktop (issue #199).

## What Changes

- The download alert hides whenever the main window is hidden (close to tray, minimize to tray, tray "Hide window"), not only when it is minimized.
- The alert comes back when the window is shown again, as it does on restore.
- A download that finishes while the window is hidden updates the alert without showing it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `downloads`: "Alert follows the main window" now covers the window being hidden to the tray, not only minimized.

## Impact

- `electron/window/create.ts`: listens to the window's `hide` and `show` events as well as `minimize` and `restore`.
- A small pure module deciding whether the alert may show for the window's state, with a test.
- Windows and macOS alike: close to tray and "Hide window" call `hide()` on both.
