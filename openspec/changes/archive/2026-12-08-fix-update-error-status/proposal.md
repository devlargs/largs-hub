# Proposal

## Why

When the update check can't reach GitHub (offline, a GitHub error, the API rate limit), the "Software update" row and the lock screen say "v<installed> — Up to date", telling the user they are current when no check happened. And when downloading or installing an update fails, the row says "Unable to check for updates", which names the wrong step (issue #173).

## What Changes

- A failed update check (network error, non-OK response from GitHub, unreadable reply) is reported as a failure and shown as "Unable to check for updates" in red, never as "Up to date".
- A failed download or install (connection lost, checksum mismatch, installer can't be launched) is shown as "Update failed to download or install" in red, distinct from a check failure.
- "Up to date" is shown only when GitHub answered and no newer release exists for this computer.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `app-updates`: the "Update status display" requirement gains separate wording for a failed check and a failed download/install, and "Verified download"'s checksum-mismatch scenario now expects the download/install failure text. A new requirement states that a failed check is never reported as up to date.

## Impact

- `electron/updater/index.ts` (`check-for-updates` handler reports a failed check)
- `electron/shared/types.ts` (one shared `UpdateCheckResult` type), `electron/preload.ts`, `src/types.ts`
- `src/store/update.ts`, `src/lib/updateStatus.ts` (new `install-error` status)
- Tests: `test/updateStore.test.ts`, `test/updateStatus.test.ts`
- Both Windows and macOS: the check and the status text are shared.
