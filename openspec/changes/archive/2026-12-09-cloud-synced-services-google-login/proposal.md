## Why

A service added on this computer starts signed in to the latest Google login here, but a service that arrives from another computer through cloud sync doesn't (issue #196). The cloud apply path writes the synced service list straight to the store and never calls `seedGoogleLogin`, so the synced service only picks up the login if its page later reaches `accounts.google.com` (after a visible reload), and pages that just show a signed-out state stay signed out.

## What Changes

- When a cloud workspace is applied, every service new to this computer gets the latest Google login copied into its partition before the synced list is written to the store, so its view can't load ahead of the login, exactly like `add-service`.
- Services that were already on this computer are untouched (they keep their own login; the existing sign-in-page fallback still covers them).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `service-sessions`: "New services start signed in to Google" now covers services that arrive through cloud sync, not just services added on this computer.

## Impact

- `electron/cloudApply.ts` (seed new services before the store write)
- New `test/cloudApplyGoogleLogin.test.ts`
- README, CHANGELOG
