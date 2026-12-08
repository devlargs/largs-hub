# Proposal

## Why

Locking the workspace hides the active service and closes the floating player, but an open **View Link** preview stays (issue #171). The preview is a native view drawn above the app, so the previewed page stays visible and usable on top of the lock screen. The remote lock goes through the same path, so it's affected too.

## What Changes

- Locking the workspace (any reason: lock button, launch, computer lock, minimized timer, remote lock) closes an open link preview, as it already closes the floating player.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `workspace-lock`: new requirement "Link preview closes on lock".

## Impact

- `electron/serviceViews/state.ts` (a `closeLinkPreview` dep), `electron/serviceViews/visibility.ts` (`setViewsSuppressed`), `electron/main.ts` (injects it).
- `test/serviceViewVisibility.test.ts`.
- Both Windows and macOS: the preview is a `WebContentsView` child of the main window on both.
