# Proposal

> **Status: parked.** Saved to revisit later; no decision has been made and nothing is planned yet.

## Why

The password lock screen has **Check for updates** at its foot, so a locked workspace can still be updated without the password. The remote lock screen ("… is using this account", shown when the account is in use on another computer) has no update check. A computer that stays remote-locked for a long time can only be updated after it takes the account back or signs out.

## What Changes

To decide:

- **Option A:** show the same update check on the remote lock screen. Installing closes and reopens the app, and the remote lock comes back on its own because another computer still holds the session.
- **Option B:** keep the remote lock screen as it is: take the account back or sign out first, then update.

Questions to settle first:

- Does updating from the remote lock screen risk anything the password-lock version doesn't? For example, could the relaunch briefly take the account before the lock is decided again? (The spec says a launch never locks on cached data.)
- Should the two lock screens share one footer, so the next change to one reaches both?

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cloud-sync`: the remote lock screen requirements, if Option A is chosen.
- `app-updates`: where an update can be started from, if Option A is chosen.

## Impact

- Renderer: the remote lock screen and the password lock screen's update-check component.
- No new IPC; the update check already works while locked.
- Windows and macOS alike.
