# Tasks

## 1. Service handlers

- [x] 1.1 Add the `isFromApp` check to `reorder-services`, `toggle-mute-service`, `toggle-service-enabled` and `toggle-service-notifications`; verify with a new test that a foreign sender leaves the store unchanged and the app still succeeds

## 2. Message list handlers

- [x] 2.1 Add the `isFromApp` check to `add-list-group`, `update-list-group` and `remove-list-group`; verify with a new test that a foreign sender fails and leaves the lists unchanged

## 3. Verification

- [x] 3.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm test`, all passing

## Workflow follow-up

- Archive the change after verification.
