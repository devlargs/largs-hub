# Tasks

## 1. Pure pieces

- [x] 1.1 Add `electron/serviceViews/floatingPlayerLayout.ts` (size, bounds from a bottom-right offset, clamped drag) and `test/floatingPlayerLayout.test.ts`; verify the tests pass
- [x] 1.2 Rewrite `floatingVideoScript.ts`: top-layer video + controls overlay, drag/click handling, exit script, `parseFloatMessage`; update `test/floatingVideoScript.test.ts` and its snapshot; verify the tests pass

## 2. Main-process wiring

- [x] 2.1 `floatingVideo.ts`: show the view as the in-app player when the script reports success, handle back/close/move reports, hide on clear, raise above other views, hide/show under the UI layer; verify with `npm run typecheck`
- [x] 2.2 `visibility.ts` / `layout.ts`: raise floating views after `showService`, hide them under dialogs with `setServiceLayerVisible`, reposition them in `repositionActiveView`; cover it in `test/floatingVideo.test.ts`; verify with `npm run typecheck` and `npm test`

## 3. Docs

- [x] 3.1 Update the README feature row, the CHANGELOG `[Unreleased]` section and the website if it describes the player; verify by reading the diff

## 4. Integration

- [x] 4.1 Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` and `npm run build`; all pass

## Workflow follow-up

- Archive the change after implementation so `openspec/specs/floating-video` is current (update its Purpose line too).
