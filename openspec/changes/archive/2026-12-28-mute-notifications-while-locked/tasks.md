# Tasks

## 1. Withhold notifications while locked

- [x] 1.1 Add the pure `isPermissionRequestAllowed` rule to `electron/servicePermissions.ts` and cover it in `test/servicePermissions.test.ts`
- [x] 1.2 Move the session permission handlers from `create.ts` to `serviceViews/permissions.ts`, passing the lock to the request handler only; test lock, unlock and the unchanged check answer with a fake session
- [x] 1.3 Have the page wrapper answer `requestPermission()` itself when already granted; cover it in `test/quietNotifications.test.ts`

## 2. Docs

- [x] 2.1 Update the README lock row, the website's lock line and CHANGELOG `[Unreleased]`

## 3. Verification

- [x] 3.1 `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` and the website build all pass
