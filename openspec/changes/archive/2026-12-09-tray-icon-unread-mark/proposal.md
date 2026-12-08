## Why

With unread messages the tray icon is replaced by a bare 16x16 red circle with a number, so it no longer looks like Largs Hub (issue #195). On macOS the menu-bar icon is a full-colour 512px image that is never a template image, so it doesn't follow light and dark menu bars and has no proper Retina version.

## What Changes

- Ship purpose-made tray icons in `assets/tray/` (16 px with a 32 px `@2x`), generated from the app icon by `scripts/generate-tray-icons.py`.
- Windows: the tray shows the app icon at all times; with unread messages it gets a red dot in the bottom-right corner. The exact count stays in the tooltip, the tray menu and the taskbar overlay.
- macOS: the menu-bar icon is a template image (a simplified one-colour glyph of the app icon) that follows the menu-bar appearance; the unread total appears as text next to it via `tray.setTitle()`.
- The tray no longer reuses the taskbar badge renderer.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tray-and-startup`: "Unread total on the tray icon" now keeps the app icon visible and marks unread messages per platform (dot on Windows, count beside a template icon on macOS).

## Impact

- `electron/tray.ts`, `electron/trayMenu.ts` (pure icon choice), `test/trayMenu.test.ts`, new `test/trayIcons.test.ts`
- New `assets/tray/*.png`, `scripts/generate-tray-icons.py`; `package.json` `build.files` gains `assets/tray/**/*`
- README, CHANGELOG
