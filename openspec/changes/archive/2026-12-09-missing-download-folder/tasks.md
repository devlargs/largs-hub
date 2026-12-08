# Tasks

## 1. Decide where a download is saved

- [x] 1.1 Add pure `electron/downloadFolder.ts` (`resolveDownloadFolder`, `isExistingDirectory`) with injected picker and store setter
- [x] 1.2 Add `test/downloadFolder.test.ts` covering no folder, present folder, missing + picked, missing + cancelled, and a file at the folder path

## 2. Wire it into downloads

- [x] 2.1 In `electron/downloads.ts`, ask with a synchronous native folder picker when the folder is missing, store the pick, and fall back to a labelled save dialog on cancel
- [x] 2.2 Update CHANGELOG.md (README if it describes the download folder)

## 3. Verify

- [x] 3.1 `npm run typecheck`, `npm run lint`, `npm test` pass

## Workflow follow-up

- Archive the change so `openspec/specs/downloads/spec.md` includes the new scenarios
