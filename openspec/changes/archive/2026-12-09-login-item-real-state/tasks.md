# Tasks

## 1. Main process

- [x] 1.1 Add pure `electron/loginItemState.ts` (`isLoginItemOn`, `needsLoginItemRefresh`) and `test/loginItemState.test.ts` (verify: `npm test`)
- [x] 1.2 `electron/ipc/loginItem.ts`: `readLoginItem()`; `refreshLoginItem()` uses `needsLoginItemRefresh`; `electron/main.ts` calls it without the stored value
- [x] 1.3 `electron/ipc/settings.ts`: `get-settings` reports `readLoginItem()`; `update-setting` applies, reads back and stores the result

## 2. Renderer

- [x] 2.1 `src/components/settings/useAppSettings.ts`: reload settings after saving `launchAtStartup`

## 3. Docs and checks

- [x] 3.1 CHANGELOG `[Unreleased]` bullet; README if it describes the toggle's behaviour
- [x] 3.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass
