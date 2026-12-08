# Proposal

## Why

Picking a passcode this computer can't decrypt from "Fill passcode" (right-click menu) or from the menu under a login field does nothing at all: nothing is typed and no message appears, so the user can't tell whether the click registered or what went wrong (issue #187). Copy in Settings → Passcodes already explains the same failure.

## What Changes

- Filling a passcode that can't be decrypted, from either menu, shows a message with the same explanation Copy gives: "This passcode can't be read on this computer. Edit it and enter it again."
- Nothing is typed into the field in that case (unchanged).
- Unreadable passcodes stay listed in both menus, so picking one is what tells the user it needs re-entering.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `passcodes`: adds a requirement that filling an unreadable passcode tells the user why nothing was filled.

## Impact

- `electron/serviceViews/passcodeMenu.ts`, `electron/serviceViews/passcodeOffer.ts`: route the fill through a shared helper that reports an unreadable passcode.
- New pure helper module plus a native message box in main; `electron/ipc/passcodes.ts` reuses the shared message text.
- Windows and macOS alike: the menus and vault are shared code; the message is a native dialog on both.
