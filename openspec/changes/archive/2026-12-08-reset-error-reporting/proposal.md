# Proposal

## Why

Forgot password says "If an account exists for that email, a reset link is on its way." for every failure except a network one (issue #174). When Firebase rate-limits the request (`auth/too-many-requests`) or fails for any other reason, no email is sent, but the user is told one is coming and is never told to try again later. Hiding "no such account" is deliberate (account enumeration); hiding every other failure is not.

## What Changes

- A reset shows the neutral "a reset link is on its way" message only when the request succeeded or failed because no account exists (`auth/user-not-found`, and `auth/user-disabled`, which would also reveal that an account exists).
- Every other failure is shown as an error with the form's usual message: "Too many attempts. Try again in a few minutes.", "That email doesn't look right." (Firebase's own `auth/invalid-email` / `auth/missing-email`), "Can't reach the server. Check your connection.", or "Something went wrong. Try again." for anything unrecognised.
- The decision moves into a pure function in `src/lib/cloudAuthErrors.ts` with tests.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `cloud-sync`: "Password reset by email" now shows rate limiting and unexpected errors as errors, keeping only "no such account" hidden.

## Impact

- `src/lib/cloudAuthErrors.ts`, `src/lib/cloudAuth.ts`, `test/cloudAuthErrors.test.ts`.
- Renderer only, no platform branch: the same on Windows and macOS.
