# Proposal

## Why

Once a master password is set there is no way back to having none (issue #190): switching **Add Security Controls** off keeps the password's hash on this computer and in the synced workspace, and switching it back on re-enables the old password without asking. The README calls the master password optional, so turning the lock off has to actually remove it.

This deliberately reverses the current `workspace-lock` requirement "Turning security controls off needs the password", which says the password is kept so switching the lock back on asks for nothing.

## What Changes

- Switching **Add Security Controls** off (with the right master password) removes the master password: nothing is stored on this computer, and the removal syncs to the account so other computers drop it too.
- Switching it on again always asks for a new master password, the same as the first time.
- A password kept from before this change while the lock is off (a "kept" password) is dropped at launch and whenever one arrives from the account with the lock off, so it can never come back on by itself.
- The "Turn off security controls" dialog says the password is removed instead of kept.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `workspace-lock`: turning security controls on always asks for a new password; turning them off removes the master password instead of keeping it.

## Impact

- `electron/ipc/security.ts` (`set-security-enabled`, `set-master-password`, launch and cloud-apply refresh)
- `src/components/settings/SecuritySection.tsx`, `src/components/MasterPasswordDialog.tsx`
- `test/securityIpc.test.ts`
- `README.md`, `CHANGELOG.md`
- Cloud sync: no schema change; `masterPasswordCredential` already syncs `null`.
- Windows and macOS alike: the handler and settings UI have no platform branches.
