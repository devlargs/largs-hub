# Tasks

## 1. Main process

- [x] 1.1 Add `electron/menuDownloads.ts` (ledger + `shouldAutoOpen`) with tests in `test/menuDownloads.test.ts` that fail without it (verify: `npm test`)
- [x] 1.2 Route "Save Image", "Download File" and "Download Video" through `startMenuDownload`, and consult the ledger in `electron/downloads.ts` (verify: `npm run typecheck`, `npm run lint`)

## 2. Docs and checks

- [x] 2.1 CHANGELOG `[Unreleased]` bullet; README / settings help text check
- [x] 2.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass

## Workflow follow-up

- Archive the change so `openspec/specs/downloads/spec.md` carries the updated requirement.
