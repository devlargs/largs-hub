# Tasks

## 1. Main process

- [x] 1.1 Add pure `electron/window/secondInstance.ts` (`secondInstanceAction`) and `test/secondInstance.test.ts` (verify: `npm test`)
- [x] 1.2 In `electron/main.ts`, request the single-instance lock before wiring; quit a second copy, and handle `second-instance` in the first with `secondInstanceAction` (verify: `npm run typecheck`, `npm run lint`)

## 2. Docs and checks

- [x] 2.1 README and CHANGELOG `[Unreleased]` bullet (verify: read the diff)
- [x] 2.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass

## Workflow follow-up

- Archive the change so `openspec/specs/app-window/spec.md` carries the new requirement.
