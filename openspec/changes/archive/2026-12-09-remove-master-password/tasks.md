# Tasks

## 1. Main process

- [x] 1.1 `set-security-enabled(false)` with the right password clears `masterPasswordCredential` as well as the flag; `set-security-enabled(true)` is refused (verify: `test/securityIpc.test.ts`)
- [x] 1.2 `set-master-password` needs the current password only while security controls are on (verify: test sets a new password over a kept one with the lock off)
- [x] 1.3 Drop a stored password while the lock is off, at launch and in `refreshLockOptions()` (verify: tests for both)

## 2. Renderer

- [x] 2.1 Settings → Security: switching on always opens "Set a master password"; the "Turn off" dialog says the password is removed (verify: `npm run typecheck`, `npm run lint`)

## 3. Docs and checks

- [x] 3.1 README workspace-lock row and CHANGELOG `[Unreleased]` bullet (verify: read the diff)
- [x] 3.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass

## Workflow follow-up

- Archive the change so `openspec/specs/workspace-lock/spec.md` carries the new requirements.
