# Tasks

## 1. Saved name in the alert

- [x] 1.1 Add a pure `savedFileName(savePath, suggestedName)` to `electron/uniqueFilename.ts` returning `path.basename(savePath)`, or `suggestedName` when the save path is empty; verify with `test/uniqueFilename.test.ts` that a "report (1).pdf" save path gives "report (1).pdf"
- [x] 1.2 Pass `savedFileName(savePath, item.getFilename())` to `noteDownloadCompleted` in `electron/downloads.ts`; verify with `npm run typecheck`

## 2. Verification

- [x] 2.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing

## Workflow follow-up

- Archive the change with `/openspec-archive` once verified
