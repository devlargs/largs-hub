# Tasks

## 1. Adapter

- [x] 1.1 Add `electron/badge-adapters/slack.ts` and register it in `index.ts`; correct the comments that say Slack uses the title "(N)" (verify: `npm run typecheck`)
- [x] 1.2 Add `test/slackBadge.test.ts` covering host matching and every scenario in the spec delta (verify: `npm test`)

## 2. Docs

- [x] 2.1 Name Slack in the README "Real unread badges" row (verify: row mentions Slack)
- [x] 2.2 Add a `CHANGELOG.md` bullet under `[Unreleased]` (verify: bullet present)

## 3. Verification

- [x] 3.1 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` all pass

## Workflow follow-up

- Archive the change with `/openspec-archive` after implementation.
