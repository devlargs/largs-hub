# Design

## Context

The lock is two store keys, both synced: `securityControlsEnabled` and `masterPasswordCredential` (a scrypt hash). Today `set-security-enabled(false)` checks the password and clears only the flag; `set-security-enabled(true)` re-enables a kept hash; `set-master-password` sets the first hash or, with the current password, replaces it. Cloud apply already writes a `null` credential from the account into the store and calls `refreshLockOptions()`.

## Goals / Non-Goals

**Goals:** "off" means no password anywhere; "on" always goes through "Set a master password"; old kept hashes can't resurrect the lock.

**Non-Goals:** a separate "Remove password" button while the lock stays on (a lock with no password can't lock, so it would just be "off"); any change to the hash format or sync schema.

## Decisions

- **Turning off removes, rather than adding a separate remove action.** The lock is useless without a password and the flag can't be on without one (`sanitizeCloudWorkspace` already enforces this for the account), so a kept password was the only reason "off" and "no password" differed. One switch, one meaning. Alternative (a "Remove master password" button) was rejected as two controls for the same state.
- **`set-security-enabled(true)` is refused.** Turning on only happens through `set-master-password`, which stores a hash and sets the flag together. This closes the path where a stale hash is re-enabled without asking.
- **`set-master-password` asks for the current password only while the lock is on.** With the lock off there is no password to protect (any kept one is stale), so it behaves as the first set.
- **Stale hashes are dropped in main** at `registerSecurityIpc` and in `refreshLockOptions()` (run after a cloud apply) when the flag is off. Clearing in the store makes main's synced-key watcher upload `null`, so the account converges; the echo guard stops a loop because the fingerprint settles.

## Risks / Trade-offs

- [A user who turned the lock off meaning to re-enable it later loses the old password] → The dialog says the password is removed; re-enabling takes setting one, which is the expected cost.
- [Two computers race: one turns off, the other changes the password at the same moment] → Existing last-writer sync rules apply; either outcome is a consistent state (off with no password, or on with one).
