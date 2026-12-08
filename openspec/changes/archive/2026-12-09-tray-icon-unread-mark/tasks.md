# Tasks

## 1. Assets

- [x] 1.1 Add `scripts/generate-tray-icons.py` and generate `assets/tray/{tray,trayUnread,trayTemplate}{,@2x}.png`; add `assets/tray/**/*` to `build.files`

## 2. Main process

- [x] 2.1 Add `trayIconFor(platform, total)` to `electron/trayMenu.ts` with tests in `test/trayMenu.test.ts`, plus `test/trayIcons.test.ts` checking the asset sizes
- [x] 2.2 In `electron/tray.ts`, load the chosen asset, mark it template on macOS, set the title on macOS, and drop the badge renderer

## 3. Docs and checks

- [x] 3.1 README, website check, CHANGELOG `[Unreleased]` bullet
- [x] 3.2 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass
