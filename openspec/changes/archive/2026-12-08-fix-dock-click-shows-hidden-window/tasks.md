# Tasks

## 1. Show the hidden window on Dock click

- [x] 1.1 Add pure `electron/window/dockActivation.ts` with a test covering no window, destroyed, hidden, minimized and visible
- [x] 1.2 Export the tray's show-window helper as `showMainWindow` and use both in `main.ts`'s `activate` handler

## 2. Verification

- [x] 2.1 Update CHANGELOG.md (and README if it describes Dock behaviour) and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing
