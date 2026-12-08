# Proposal

## Why

If the folder chosen in Settings → Downloads is deleted, renamed, or on a drive or volume that is no longer connected, every download is pointed into that missing folder, fails, and disappears without a message (issue #198).

## What Changes

- When a download starts and the chosen download folder can't be found, the app opens the native folder picker (the same one as Settings → Downloads → Browse), titled to say the download folder wasn't found.
- The picked folder becomes the new download folder setting, and the download is saved there.
- If the user cancels the picker, the download falls back to the system save dialog (also labelled as "download folder not found") instead of silently failing.
- The folder still only ever comes from a native dialog shown by the app.

## Capabilities

### New Capabilities

None

### Modified Capabilities

- `downloads`: the download folder setting gains the missing-folder behaviour.

## Impact

- `electron/downloads.ts` (will-download handler), a new pure module deciding where a download goes, and its test.
- Windows (deleted folder, unplugged USB / network drive letter) and macOS (deleted folder, ejected `/Volumes/...`) behave the same.
