# Tasks

## 1. Preset

- [x] 1.1 Add `{ name: "Slack", url: "https://app.slack.com", icon: "slack.png" }` to `POPULAR_SERVICES` in `src/lib/serviceDraft.ts` (verify: `npm run typecheck`)
- [x] 1.2 Add a `test/serviceDraft.test.ts` case asserting the Slack preset's name, URL and icon and that it sorts between Reddit and Todo (verify: `npm test`)

## 2. Docs

- [x] 2.1 Name Slack in the README "Unified workspace" preset list and the website preset paragraph in `website/index.html` (verify: `cd website && npm run build`)
- [x] 2.2 Add a `CHANGELOG.md` bullet under `[Unreleased]` (verify: bullet present)

## 3. Verification

- [x] 3.1 `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` all pass

## Workflow follow-up

- Archive the change with `/openspec-archive` after implementation.
