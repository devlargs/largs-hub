# Proposal

## Why

With "Open file on finish" on, a file saved from the app's own right-click menu ("Save Image", "Download File", "Download Video" on Reddit) is shown in its folder instead of opened, even when it is a PNG, PDF or MP4. The auto-open check counts only Chromium's user-gesture flag, and those downloads are started from the main process, where there is no page gesture (issue #197).

## What Changes

- A download started from one of the app's right-click download items counts as user-started for "Open file on finish", next to Chromium's own gesture flag.
- The safe-type allowlist is unchanged: other types are still shown in their folder.
- Page-started downloads with no click still aren't opened.

## Capabilities

### New Capabilities

### Modified Capabilities

- `downloads`: "Open file on finish" treats a right-click menu download as one the user clicked.

## Impact

- `electron/serviceViews/contextMenu.ts`, `electron/serviceViews/redditVideoMenu.ts`: start downloads through a helper that notes them.
- `electron/downloads.ts`: consults the note in `will-download`.
- New pure module `electron/menuDownloads.ts` with tests. Windows and macOS share this code path.
