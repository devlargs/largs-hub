# Design

## Context

`webContents.downloadURL()` from main starts a download without a page user gesture, so `DownloadItem.hasUserGesture()` is false and `downloads.ts` won't auto-open it. The `will-download` handler is per session and receives the `webContents` that started the download.

## Goals / Non-Goals

**Goals:** right-click menu downloads auto-open when the type is safe, the same on Windows and macOS.

**Non-Goals:** changing the allowlist; trusting anything the page can trigger.

## Decisions

- **A short-lived ledger in main.** The menu items call `startMenuDownload(wc, url)`, which records `{webContentsId, url, time}` and then calls `downloadURL`. `will-download` consumes a matching entry (same webContents id, the first URL of `item.getURLChain()` equal after URL normalisation, recorded within 60 s). Entries are single-use. Only main can add entries, so a page can't make its own download count. Alternative considered: flag "the next download on this webContents"; rejected because a page-started download racing the menu click could take the flag.
- **Pure logic.** The ledger and the `shouldAutoOpen` decision live in `electron/menuDownloads.ts` (no Electron imports) so they are unit-tested.

## Risks / Trade-offs

- [The requested URL is normalised differently by Chromium] → both sides go through `new URL().href`; an unmatched entry just means the old behaviour (shown in folder) and expires.
