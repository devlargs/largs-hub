# Tasks

## 1. Reopen the edited service

- [x] 1.1 In `update-service`, when the URL changes on the active service, send `show-service` to the UI view after destroying the view; cover it with a test (active → sent, background → not sent, unchanged URL → not sent)

## 2. Verification

- [x] 2.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing
