# Design

## Decision: classify by Firebase error code

`resetOutcome(error)` in `cloudAuthErrors.ts` (pure) maps a failed `sendPasswordResetEmail` to a form result:

- `auth/user-not-found`, `auth/user-disabled` → `{ ok: true, message: RESET_SENT_MESSAGE }`. Both would tell a stranger an address has (or had) an account, so they stay hidden.
- anything else → `{ ok: false, error: authErrorMessage(error) }`, which already covers too-many-requests, invalid/missing email, network and the generic fallback.

`sendReset` calls Firebase directly (not through `attempt`, which loses the code) and logs only the code of an unrecognised error, never the error object, which can carry the email.

Classifying by code rather than by the displayed message removes the old string comparison against the network message.
