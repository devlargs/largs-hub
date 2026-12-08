# Design

## Context

`hookDownloadSession` (`electron/downloads.ts`) reads `downloadFolder` in the session's `will-download` event and calls `item.setSavePath()` synchronously. Electron only honours a save path set during that event; if none is set, Chromium shows its own save dialog (the existing "no folder" behaviour).

## Goals / Non-Goals

**Goals:** detect a missing folder before setting the save path; ask for a new one; never lose the download silently.

**Non-Goals:** recreating the missing folder (it may be on a drive that is gone, and recreating a deleted folder the user removed on purpose is surprising); a missing-folder badge in Settings.

## Decisions

- **Synchronous folder picker inside `will-download`** (`dialog.showOpenDialogSync` with the main window as parent). The save path must be set before the handler returns, so an async picker would arrive too late. Alternative: cancel the download and restart it via `downloadURL` after an async picker; rejected because it loses POST bodies and revoked `blob:` URLs. The modal picker blocks the main process only while the user is choosing, like the save dialog it replaces.
- **Cancel falls back to the save dialog**: leave the save path unset and set `setSaveDialogOptions` with a "download folder not found" title (Windows) / message (macOS). The user still gets the file and a visible explanation.
- **The decision is a pure function** (`electron/downloadFolder.ts`) with injected `isDirectory` / `pickFolder` / `saveFolder`, so it is unit-tested without Electron.
- **Existence check** is `fs.statSync(...).isDirectory()` wrapped in try/catch, so a file at that path, a missing drive letter, or an ejected volume all count as missing.

## Risks / Trade-offs

- [Several downloads start at once with the folder missing] → handlers run one after another on the main thread; the first picks a folder and stores it, so the next finds it present and doesn't ask again.
- [Slow network drive makes `statSync` slow] → only one stat per download, the same cost as `uniqueSavePath`'s existing check.
