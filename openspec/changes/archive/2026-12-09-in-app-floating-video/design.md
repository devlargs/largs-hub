# Design

## Context

Today `floatVideoIfPlaying` runs `video.requestPictureInPicture()` in the YouTube view (with a user gesture) and hides the view; Chromium opens its own OS-level PiP window, which no app can confine to its window. Its "back to tab" and close buttons are inferred from whether the video is still playing after `leavepictureinpicture`. Service views are `WebContentsView` children of the one window; only the active one is visible, and React dialogs hide it via the ref-counted UI layer (`uiLayer.ts` → `setActiveViewVisible`).

## Goals / Non-Goals

**Goals:** the player is a native view inside the window, above the active service and Home, clamped to the service area, draggable, hidden under dialogs; no OS-level window.

**Non-Goals:** resizing the player; remembering its position across restarts; floating anything other than YouTube.

## Decisions

1. **The YouTube view itself is the player.** On float, the view is kept visible and its bounds shrink to a 16:9 box in the service area's bottom-right corner (rounded via `setBorderRadius`). The `<video>` can't move to another `webContents`, so reusing the view is the only way to keep the same playback. Alternative: Document PiP / a child `BrowserWindow`. Both are OS windows again (a child window is not clipped to its parent on Windows), so rejected.
2. **The page shows only the video, via the top layer.** The page script puts the `<video>` in the top layer (`popover="manual"` + `showPopover()`) and styles it to fill the viewport with `!important`, so YouTube's inline sizes and any `transform`/`contain` ancestors can't clip it. A second, transparent popover above it carries the hover controls (Back to YouTube, Close) and the drag surface. Elements are built with `createElement`/`textContent` only (YouTube enforces Trusted Types). The script runs in the existing isolated world (1208) so the page can't read the token. Exiting hides both popovers and removes the style and controls; YouTube relays out on the resize back to full size.
3. **Reports keep the console-token channel.** `TOKEN` = back, `TOKEN:closed` = close, `TOKEN:move:<dx>,<dy>` = drag delta (screen CSS px, batched per animation frame). One pure `parseFloatMessage` replaces the two matchers. Main multiplies drag deltas by the view's zoom factor.
4. **Geometry is pure** (`floatingPlayerLayout.ts`): size = 35% of the pane width clamped to 240–480 px (and to the pane), 16:9; position is stored as an offset from the pane's bottom-right corner (default 16 px), clamped so the box stays inside the pane. Storing the offset from the bottom-right keeps the player in its corner when the window resizes. The offset lives in memory for the session.
5. **Z-order:** after `showService` shows a view, floating views are raised by remove + re-add (`addChildView`) when they aren't already the topmost child. The link preview and download toasts are added when they open, so they still land above. CLAUDE.md warns reordering is unreliable on Windows; remove + add is a fresh insertion rather than a reorder, which is what the overlays already rely on.
6. **Dialogs:** the UI-layer counter now drives `setServiceLayerVisible`, which hides/shows the active view (as before) and every shown player, and records whether the UI layer is up, so a float that starts while a dialog is open stays hidden until it closes. The lock keeps using `setActiveViewVisible` directly, since locking ends every float anyway.
7. **Ending a float** (`clearFloat`: close button, back, unfloat, lock) hides the view if it isn't the active service and resets its radius; `showService` gives an active YouTube its full bounds back.

## Risks / Trade-offs

- [YouTube DOM changes break the script] → it only needs a `<video>` element; it fails closed (returns false, nothing floats).
- [Re-adding a view on Windows] → done only when the floating view isn't already topmost, so at most once per service switch.
- [The page sees a small viewport and relays out] → harmless; it is relaid out again when shown full size.
- [The player covers the bottom-right of the service under it] → it can be dragged anywhere, or closed.
