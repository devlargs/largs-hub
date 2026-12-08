# Tasks

## 1. Mute rule

- [x] 1.1 Add `isPageAudioMuted` to `electron/serviceFlags.ts` and cover it in `test/serviceFlags.test.ts` (Sound off, locked, locked-but-playing-through); verify with `npm test`

## 2. Lock wiring

- [x] 2.1 Add `playingThroughLock` to `serviceViews/state.ts`; fill it in `setViewsSuppressed(true)` before floats end, clear it on unlock, `forgetView`/teardown and `clearAllViewState`
- [x] 2.2 Use the audio rule in `sound.ts` (`setAudioMuted`) and `create.ts`; keep notifications silent while locked
- [x] 2.3 Add a test in `test/serviceViewVisibility.test.ts`: a floating YouTube view stays unmuted while locked (notifications quiet), others muted, a muted YouTube stays muted, cleared on unlock; verify with `npm test`

## 3. Docs

- [x] 3.1 Update README lock/floating player lines, website if it mentions it, and CHANGELOG `[Unreleased]`

## 4. Verification

- [x] 4.1 `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` all pass

## Workflow follow-up

- Archive the change, then commit with "fixes #201" and push to main.
