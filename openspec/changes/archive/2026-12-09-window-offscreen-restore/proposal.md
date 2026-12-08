# Proposal

## Why

The window reopens at its saved position and size without checking them against the screens connected now (issue #203). After a second monitor is unplugged, or the layout or resolution changes, it can open partly or fully off-screen with no obvious way back. A size synced from a computer with a larger screen is also used as it is.

## What Changes

- At launch, check the saved position against the connected displays' work areas. If the window's titlebar wouldn't be reachable on any of them, open it centred on the primary display instead.
- Clamp the restored size to the work area of the display the window opens on, moving it inside that work area when the clamped window would still overflow it.
- A window saved maximized maximizes on the display it now opens on.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-window`: "Remembered window size, position and state" adds a requirement that the restored window is always reachable on a connected display.

## Impact

- Main: `electron/window/create.ts` (reads `screen` displays before creating the window) and a new pure module `electron/window/windowPlacement.ts` with a Vitest suite.
- No IPC, store schema or renderer changes. The saved bounds stay as they are; only what the window opens with changes.
- Windows and macOS share the code; both report work areas in DIPs, excluding the taskbar or the menu bar and Dock.
