# Tasks

## 1. Report a failed check

- [x] 1.1 Add `UpdateCheckResult` (with `checkFailed?: boolean`) to `electron/shared/types.ts` and use it in `electron/preload.ts` and `src/types.ts`; verify with `npm run typecheck`
- [x] 1.2 Return `{ updateAvailable: false, checkFailed: true }` from the `check-for-updates` handler on a non-OK response or a thrown error; verify with `npm run typecheck`
- [x] 1.3 Make the update store set `"error"` when `checkFailed` is true, with a test in `test/updateStore.test.ts` that fails before the change

## 2. Separate download/install failures

- [x] 2.1 Add the `"install-error"` status ("Update failed to download or install", red) to `src/lib/updateStatus.ts` and set it when `downloadAndInstallUpdate()` rejects; verify with updated `test/updateStatus.test.ts` and `test/updateStore.test.ts`
- [x] 2.2 Add a `CHANGELOG.md` bullet under `[Unreleased]`; verify `typecheck`, `lint` and `test` pass

## Workflow follow-up

- Archive the change after implementation so `openspec/specs/app-updates` is updated.
