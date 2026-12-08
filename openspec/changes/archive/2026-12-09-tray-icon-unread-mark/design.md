## Context

`electron/tray.ts` swaps the tray image for `renderBadgePng(total, 16)` (the taskbar overlay badge) when anything is unread, and otherwise passes the 512x518 `assets/ico/icon.png` at full size. Nothing is a template image.

## Goals / Non-Goals

**Goals:** the icon stays recognisable with unread messages; correct 16/32 px sizes; a template image on macOS.
**Non-Goals:** a numeric badge drawn on the Windows tray icon (unreadable at 16 px; the count already shows in the taskbar overlay, tooltip and menu); changing the taskbar overlay or Dock badge.

## Decisions

- **Static assets instead of runtime compositing.** Compositing at runtime would need the base icon's pixels (`toBitmap()` order and premultiplication are platform-dependent). The only states are "read" and "unread", so both are pre-rendered by `scripts/generate-tray-icons.py` (Pillow) and committed. Electron picks up `@2x` files next to the base file and treats names ending in `Template` as template images; `setTemplateImage(true)` is also called explicitly.
- **macOS template is a simplified glyph** (ring, window, crown). The full artwork thresholded to one colour turned to noise at 16 px.
- **macOS count via `setTitle`.** A template image can't carry colour, so the count goes beside it; `setTitle("")` clears it. `setTitle` is macOS-only in Electron, so it is never called on Windows.
- **Pure choice** `trayIconFor(platform, total)` in `trayMenu.ts` returns `{ file, template, title }`, unit-tested; `tray.ts` only loads and applies it. A test also checks the asset files exist at 16/32 px.

## Risks / Trade-offs

- Assets go stale if the app icon changes → the script regenerates them; noted in its docstring.
- Not verifiable without running the app: how the template glyph looks in a real menu bar.
