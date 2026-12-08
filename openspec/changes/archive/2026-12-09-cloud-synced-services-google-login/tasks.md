# Tasks

## 1. Main process

- [x] 1.1 Add `test/cloudApplyGoogleLogin.test.ts`: new synced services are seeded before the list is stored; existing ones aren't (fails before the fix)
- [x] 1.2 In `electron/cloudApply.ts`, await `seedGoogleLogin` for each service new to this computer before writing the synced keys

## 2. Docs and checks

- [x] 2.1 README, website check, CHANGELOG `[Unreleased]` bullet; fix the `googleLoginShare.ts` module comment
- [x] 2.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass
