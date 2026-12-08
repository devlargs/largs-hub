# Tasks

## 1. Main process

- [x] 1.1 Add `trayAttachesContextMenu` and `trayClickAction` to `electron/trayMenu.ts` with tests in `test/trayMenu.test.ts` (verify: `npm test`)
- [x] 1.2 In `electron/tray.ts`, skip `setContextMenu` on macOS, route `click` through `trayClickAction`, and pop the menu up on `right-click` on macOS (verify: `npm run typecheck`, `npm run lint`)

## 2. Docs and checks

- [x] 2.1 README (Tray & startup row), website check, CHANGELOG `[Unreleased]` bullet
- [x] 2.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass

## Workflow follow-up

- Archive the change so `openspec/specs/tray-and-startup/spec.md` carries the updated requirement.
