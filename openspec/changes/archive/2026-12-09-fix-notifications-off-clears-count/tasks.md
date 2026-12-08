# Tasks

## 1. Drop the count when Notifications goes off

- [x] 1.1 Add `test/serviceToggles.test.ts` covering that turning Notifications off clears the count and turning it on does not, and verify it fails against the current code
- [x] 1.2 Make `toggleNotifications` call `clearNotificationCount` when the switch goes off and verify `npm test` passes
- [x] 1.3 Add a CHANGELOG.md bullet under [Unreleased] and verify `npm run typecheck` and `npm run lint` pass

## Workflow follow-up

- Archive the change so `openspec/specs/notification-badges/spec.md` carries the new rule.
