# Design

## Context

`createWindow()` passes `store.get("windowBounds")` straight to `new BrowserWindow`. Nothing in `electron/` reads the `screen` module. Neither Windows nor macOS reliably moves a frameless window back that was placed outside every display, so the app has to.

## Goals / Non-Goals

**Goals:** the window always opens with its titlebar reachable on a connected display; the size never exceeds that display's work area.

**Non-Goals:** reacting to displays removed while the app is running (both OSes already move windows off a removed display); rewriting the stored bounds (the next move or resize saves the corrected ones anyway).

## Decisions

- **Pure placement function** `fitWindowBounds(saved, workAreas, primaryWorkArea)` in `electron/window/windowPlacement.ts`, no Electron import, so it is unit-tested. `create.ts` feeds it `screen.getAllDisplays().map(d => d.workArea)` and `screen.getPrimaryDisplay().workArea` (both in DIPs, the same units as `BrowserWindow` bounds, on both platforms).
- **"Reachable" means the titlebar strip** (window top, `TITLEBAR_HEIGHT` tall) overlaps some work area by at least 100 px wide and half the titlebar tall. The titlebar is where the user drags the window, so that is the part that must be on screen. The tolerance keeps windows Windows itself places a few pixels outside the work area (invisible resize borders, snapped windows) where they are. Alternative: the whole window on screen, rejected because it would move windows users deliberately leave hanging off an edge.
- **The display used** is the one with the largest titlebar overlap; off-screen falls back to the primary display, centred.
- **Size clamping** caps width and height at that work area's; if the clamped window then overflows the work area it is shifted inside. A saved bounds with no position (first launch) gets only the size clamp and keeps letting Electron centre it.
- Maximize is unchanged: it now happens after the window was created on a connected display, so it maximizes there.

## Risks / Trade-offs

- [A display smaller than the 480×600 minimum] → Electron enforces `minWidth`/`minHeight` anyway; the window is as small as allowed.
- [`screen` unavailable before `ready`] → `createWindow` already runs after `app.whenReady()`.
