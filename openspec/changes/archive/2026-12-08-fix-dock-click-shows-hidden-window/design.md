# Design

## Decision

`activate` asks a pure function, `dockActivation(window)`, what to do with the main window's state (missing/destroyed, visible, minimized): `"create"` when there is no usable window, `"show"` when it is hidden or minimized, `"none"` when it is already on screen. `"show"` reuses the tray's restore/show/focus helper, now exported as `showMainWindow`, so the Dock and the menu bar icon bring the window back the same way.

Keeping the decision pure lets it be unit-tested without Electron; the handler itself stays a two-line switch.

## Platforms

macOS only. `activate` is never emitted on Windows, where the notification area icon already restores the window through the same helper.
