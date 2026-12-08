# Design

## Context

The `check-for-updates` handler in main catches every failure and returns `{ updateAvailable: false }`, the same value as "no newer release", so the renderer store can't tell them apart. The store also uses one `"error"` status for both a failed check and a failed download/install, and `updateDescription` words it as a check failure.

## Goals / Non-Goals

**Goals:** a failed check and a failed download/install each get their own, accurate text, in Settings and on the lock screen.

**Non-Goals:** showing the underlying error reason (offline vs rate limit) to the user; automatic retries.

## Decisions

- **Main returns `checkFailed: true` rather than throwing.** A rejected `ipcMain.handle` logs "Error occurred in handler" in main for an ordinary offline check, and the renderer's `.catch` would mix IPC failures with check failures anyway. A field on the result keeps the reply typed and quiet. The renderer still treats a rejected IPC call as a failed check.
- **One shared `UpdateCheckResult` type** in `electron/shared/types.ts`, used by the handler, preload and `src/types.ts`, instead of the shape typed twice inline today.
- **A new `"install-error"` status** next to `"error"` (kept as the check failure, so existing callers and the button logic stay the same). Both are red. After an install error the button offers "Check for Updates" / "Check again", which re-checks and then offers "Update Now" again, as today.

## Risks / Trade-offs

- [A GitHub reply with no usable asset still means "Up to date"] → That is a real answer (no update for this computer), matching the "Missing file for this platform" scenario.
