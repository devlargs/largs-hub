# Proposal

## Why

On macOS, with "Close to tray" or "Minimize to tray" on, closing or minimizing hides the window to the menu bar. Clicking the Dock icon afterwards does nothing (issue #175): the `activate` handler only creates a window when none exist, and a hidden window still exists. The menu bar icon is the only way back.

## What Changes

- Clicking the Dock icon shows, restores and focuses the main window when it is hidden or minimized, and still opens a new window when there is none.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `app-window`: "Reopening from the Dock" also covers a window hidden to the menu bar.

## Impact

- `electron/main.ts` (`activate`), `electron/tray.ts` (the shared show-window helper), a new pure `electron/window/dockActivation.ts` and its test.
- macOS only: `activate` is only emitted on macOS. Windows is unaffected; there a hidden window comes back from the notification area icon.
