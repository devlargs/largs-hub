# Tasks

## 1. Re-apply the blur after every page load

- [x] 1.1 Add `test/blurPolicy.test.ts` for `shouldBlurOnLoad` and verify it fails before the module exists
- [x] 1.2 Add `electron/serviceViews/blurPolicy.ts` and call it from the per-load `dom-ready` handler in `create.ts`; verify `npm test` passes
- [x] 1.3 Add a CHANGELOG.md bullet under [Unreleased] and verify `npm run typecheck` and `npm run lint` pass

## Workflow follow-up

- Archive the change so `openspec/specs/privacy-controls/spec.md` carries the new scenario.
