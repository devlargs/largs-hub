# Tasks

## 1. Spare services with an open call window

- [x] 1.1 Add a `hasCallWindow` case to `test/hibernationPolicy.test.ts` and verify it fails against the current policy
- [x] 1.2 Add `hasCallWindow` to `HibernationCandidate` as a busy condition, add `hasOpenCallWindow(serviceId)` to `callWindow.ts`, fill it in the sweep, and verify `npm test` passes
- [x] 1.3 Add a CHANGELOG.md bullet under [Unreleased], update the README hibernation row, and verify `npm run typecheck` and `npm run lint` pass

## Workflow follow-up

- Archive the change so `openspec/specs/service-hibernation/spec.md` carries the new rule.
