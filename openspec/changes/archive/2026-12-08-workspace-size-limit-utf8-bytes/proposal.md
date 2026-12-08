# Proposal

## Why

Before pushing the workspace to the account, sync checks it against a 900,000 limit meant to keep it under Firestore's 1 MiB per-document limit, but it counts JavaScript string characters, not UTF-8 bytes (issue #176). A workspace with a lot of non-ASCII text (CJK or Thai automation messages, emoji) can pass the check, be rejected by Firestore, and show the generic "Couldn't save your workspace to your account." on every later change instead of "Your workspace is too large to sync."

## What Changes

- The size check measures the workspace as UTF-8 bytes of its JSON, the way Firestore counts string sizes, with the same 900,000 limit.
- The spec's "900,000 characters" becomes "900,000 bytes (UTF-8)". This conflicts with the current baseline spec, which describes the buggy character count; the issue is the source of the new behaviour.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `cloud-sync`: "Workspace size limit" measures UTF-8 bytes instead of characters.

## Impact

- `src/lib/cloud-sync/workspace.ts` (the push check) and a new pure helper `src/lib/cloud-sync/workspaceSize.ts`.
- New test `test/cloudWorkspaceSize.test.ts`.
- Both Windows and macOS: renderer code with no platform branch.
