# Tasks

## 1. Title pattern

- [x] 1.1 Anchor the shared title pattern to the start of the title, add an optional per-adapter `titleCountPattern`, and build the poll script's title check from the same patterns; verify with tests that "Song (2019) - YouTube" gives 0 and "(3) Inbox" gives 3, through both `parseTitleCount` and the generated poll script
- [x] 1.2 Give the Gmail adapter its "Inbox (N) - …" title pattern; verify with a test that a Gmail title gives its count and the same title on a non-Gmail service gives 0

## 2. Verification

- [x] 2.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing

## Workflow follow-up

- Archive the change after verification.
