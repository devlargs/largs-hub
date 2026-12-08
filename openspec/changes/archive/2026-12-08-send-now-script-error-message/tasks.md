# Tasks

## 1. Send now result

- [x] 1.1 Add a pure `sendNowError(result)` helper in `electron/messengerAutomation/sendNowResult.ts` mapping `no-input`, `no-send-button`, `null` (view gone) and anything else (`error`, unexpected values) to the panel's message; verify with `test/sendNowResult.test.ts` that `error` gives "Could not run in the page" and `null` gives "Service is not loaded"
- [x] 1.2 Use the helper in the `sendChatMessage` branch of `electron/messengerAutomation/index.ts`; verify with `npm run typecheck`

## 2. Verification

- [x] 2.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing

## Workflow follow-up

- Archive the change with `/openspec-archive` once verified
