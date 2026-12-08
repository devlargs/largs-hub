# Proposal

## Why

With "Close to tray" or "Minimize to tray" on, a left click on the tray icon is meant to bring the window back (issue #194). The icon always has its menu attached with `tray.setContextMenu`, which is right for Windows (left click fires `click`, right click opens the menu), but on macOS Electron pops that menu up on a left click of a menu-bar icon and does not emit `click` while a context menu is set. So on a Mac a click shows the menu and the window only comes back through "Show window", unlike Windows and unlike what the spec says.

## What Changes

- macOS: the menu is no longer attached with `setContextMenu`. A left click restores, shows and focuses the window, like Windows; a right click or Ctrl-click opens the tray menu, built fresh at that moment so it carries the current unread counts and Show/Hide label.
- Windows: unchanged (menu attached, left click restores, right click opens the menu).
- The README says what a click and a right click do.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tray-and-startup`: "Tray icon click" now says the left click behaves the same on both platforms and how the menu is opened on each.

## Impact

- `electron/trayMenu.ts`: pure `trayAttachesContextMenu(platform)` and `trayClickAction(platform, ctrlKey)`, with tests in `test/trayMenu.test.ts`.
- `electron/tray.ts`: uses them in `syncTray`/`refreshTray`; adds a `right-click` handler that calls `popUpContextMenu(buildMenu())`.
- README, website check, CHANGELOG.
