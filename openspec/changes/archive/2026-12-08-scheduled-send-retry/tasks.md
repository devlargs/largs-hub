# Tasks

## 1. Scheduled send retry

- [x] 1.1 Add pure `nextScheduledStep` to `electron/messengerAutomation/scheduledSend.ts` with tests (sent → done; failure inside the grace → retry in 15 s; past the grace → give up)
- [x] 1.2 Use it in `startSendChat` (`tasks.ts`): store the reason, wake a missing view via `handleMissingView`, re-arm, give up after the grace
- [x] 1.3 Make `sweepOverdue` skip a scheduled send that is already retrying
- [x] 1.4 Add panel labels for "Waiting for the service to load" and "not-sent" with tests

## 2. Verification

- [x] 2.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing
