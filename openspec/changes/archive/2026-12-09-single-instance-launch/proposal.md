# Proposal

## Why

Nothing stops Largs Hub from running twice (issue #191). A second launch from the Start menu, a shortcut, a login item or `open -n` starts a full second copy that shares the settings file, the service session folders, the tray and the scheduled automations with the first, and claims the same cloud device ID.

## What Changes

- Only one copy of Largs Hub runs at a time, on Windows and macOS.
- Launching the app while it is already running brings the running window to the front (restoring it if minimized, showing it if hidden to the tray or menu bar, or opening a window on macOS if the running copy has none), and the new launch exits without starting anything.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-window`: adds a requirement that a second launch focuses the running copy instead of starting another.

## Impact

- `electron/main.ts`: requests the single-instance lock before any wiring or startup; a second process quits, the first handles `second-instance`.
- New pure module `electron/window/secondInstance.ts` (what to do with the window) with a Vitest suite.
- README and CHANGELOG.
