# Tasks

## 1. Main process

- [x] 1.1 Add pure `electron/loginLaunch.ts` (`isMacLoginLaunch`, `sessionStartedAt`) and `test/loginLaunch.test.ts` (verify: `npm test`)
- [x] 1.2 In `electron/ipc/cloud.ts`, compute the macOS decision once (first ask, after ready) from `wasOpenedAtLogin`, Launch at startup, boot time and `/dev/console` ctime (verify: `npm run typecheck`, `npm run lint`)

## 2. Docs and checks

- [x] 2.1 README (drop the macOS gap), comments in `loginItem.ts`, CHANGELOG `[Unreleased]` bullet (verify: read the diff)
- [x] 2.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass

## Workflow follow-up

- Archive the change so `openspec/specs/cloud-sync/spec.md` carries the updated requirement.
