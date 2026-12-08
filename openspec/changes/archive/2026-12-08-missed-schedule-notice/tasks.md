# Tasks

## 1. Keep missed messages listed

- [x] 1.1 `planTaskRestore` keeps an existing `lastResult` as the drop reason; add pure `isDormantTask`; tests
- [x] 1.2 Add `holdTask` to `lifecycle.ts` and re-add every dropped task in `restorePersistedTasks`; remove the `messenger-automation-missed` event
- [x] 1.3 Exclude dormant tasks from `hasAutomationForService` / `hasAnyAutomation`

## 2. Panel

- [x] 2.1 Label `missed-while-closed`, show "Dismiss" for a dormant task, remove `onMissed` (preload, `src/types.ts`, hooks) and `missedMessage`; tests

## 3. Verification

- [x] 3.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing
