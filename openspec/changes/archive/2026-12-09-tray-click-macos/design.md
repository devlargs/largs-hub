# Design

## Context

`electron/tray.ts` creates the `Tray`, wires `click` to `showMainWindow`, and `refreshTray()` (run on every badge change) calls `setContextMenu(buildMenu())`. In Electron's macOS tray implementation (`tray_icon_cocoa.mm`), a left mouse-up on a status item that has a context menu pops that menu up and returns before `click` is emitted. On Windows the attached menu only opens on right click, and `click` fires on left click.

## Decisions

- **No attached menu on macOS.** `trayAttachesContextMenu("darwin")` is false, so `refreshTray()` skips `setContextMenu` there (it still updates the image and tooltip). With no menu set, macOS emits `click` on left click and `right-click` on right click.
- **Open the menu on demand.** A `right-click` handler calls `tray.popUpContextMenu(buildMenu())` on macOS. Building it at open time keeps counts and the Show/Hide label current without rebuilding on every badge change. Windows keeps `setContextMenu`, since that is the platform's native right-click path and already works; its `right-click` handler does nothing.
- **Ctrl-click.** macOS users expect Ctrl-click to act as a right click. `trayClickAction(platform, ctrlKey)` returns `"menu"` for a Ctrl-click on macOS, `"show"` otherwise; the `click` handler reads `event.ctrlKey`.
- **Pure decisions.** Both functions live in `trayMenu.ts` (no Electron import) and are unit-tested; the platform is passed in.

## Risks / Trade-offs

- [The Electron internals could change] → the decision is explicit per platform, so a future Electron that emits `click` with a menu attached changes nothing for us.
- [Linux (unofficial)] → treated like Windows: menu attached, which is what Linux needs (it may not emit `click` at all).
- Can't be verified on a Mac from here; the user checks it manually.
