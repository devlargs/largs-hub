# Tasks

## 1. Size check

- [x] 1.1 Add a pure `workspaceSizeBytes` / `isWorkspaceTooLarge` helper in `src/lib/cloud-sync/workspaceSize.ts` that measures the workspace's JSON as UTF-8 bytes; verify with tests that CJK text counts 3 bytes per character, emoji 4, and a workspace under 900,000 characters but over 900,000 bytes is too large
- [x] 1.2 Use the helper in the push check in `src/lib/cloud-sync/workspace.ts`

## 2. Verification

- [x] 2.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing
