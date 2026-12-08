# Proposal

## Why

A Mac that starts Largs Hub at login can take the account's session from the computer you're using (issue #192). macOS login items take no arguments, so the Mac relies on the system's "opened at login" flag, which macOS 13 and later may not report; the login launch then counts as a normal one and the other computer locks.

## What Changes

- On macOS, a launch also counts as a launch at login when **Launch at startup** is on and the app started within a few minutes of the user's Mac session beginning (the later of the system boot and the current user's login). The system's own flag still counts when it is reported.
- A Mac started at login therefore stays behind the remote lock screen while another computer has the account, until someone there picks **Use Largs Hub here**.
- Windows is unchanged: it already recognises its own launch at sign-in from the login item's argument.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cloud-sync`: "Launch at login never takes the account" no longer depends on macOS reporting the login launch.

## Impact

- New pure module `electron/loginLaunch.ts` (the macOS decision) with a Vitest suite.
- `electron/ipc/cloud.ts`: `wasLaunchedAtLogin` uses it on macOS, computed once at startup.
- README (drops the documented macOS gap) and CHANGELOG.
