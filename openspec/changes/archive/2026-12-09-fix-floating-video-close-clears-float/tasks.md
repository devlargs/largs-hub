# Tasks

## 1. Clear the float when the player is closed

- [x] 1.1 Add tests to `test/floatingVideoScript.test.ts` for the close report and `isPlayerClosedMessage`, and verify they fail
- [x] 1.2 Report the close in `buildFloatVideoScript`, add `isPlayerClosedMessage`, clear the float on it in `floatingVideo.ts`, update the snapshot, and verify `npm test` passes
- [x] 1.3 Add a CHANGELOG.md bullet under [Unreleased], check the README, and verify `npm run typecheck` and `npm run lint` pass

## Workflow follow-up

- Archive the change so `openspec/specs/floating-video/spec.md` carries the new rule.
