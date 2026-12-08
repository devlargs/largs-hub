# Tasks

## 1. Reset outcome

- [x] 1.1 Add a pure `resetOutcome(error)` to `src/lib/cloudAuthErrors.ts` that hides only `auth/user-not-found` / `auth/user-disabled` and maps every other code through `authErrorMessage`; verify with tests that too-many-requests, invalid-email, network and unknown codes are errors and user-not-found is the neutral message
- [x] 1.2 Use it in `sendReset` (`src/lib/cloudAuth.ts`), logging only the code of unrecognised errors, and fix the comment

## 2. Verification

- [x] 2.1 Update CHANGELOG.md and run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, all passing

## Workflow follow-up

- Archive the change after verification.
