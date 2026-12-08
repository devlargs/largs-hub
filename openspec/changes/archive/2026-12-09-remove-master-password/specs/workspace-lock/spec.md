## MODIFIED Requirements

### Requirement: Turning security controls on

The app SHALL offer an "Add Security Controls" switch in Settings → Security, and switching it on MUST ask for a new master password (entered twice) before anything is stored, every time, because a master password never outlives the lock being switched off.

#### Scenario: First time on

- **WHEN** the user switches Add Security Controls on and no master password has ever been set
- **THEN** a "Set a master password" dialog asks for a password and its confirmation
- **AND** the switch only stays on once a valid password has been saved

#### Scenario: Back on after being turned off

- **WHEN** the user switches Add Security Controls on after having switched it off
- **THEN** the "Set a master password" dialog asks for a new password, as it did the first time
- **AND** the old password no longer unlocks anything

#### Scenario: Cancelling the first password

- **WHEN** the user cancels the "Set a master password" dialog
- **THEN** security controls stay off

### Requirement: Turning security controls off needs the password

Switching Add Security Controls off while a master password is set MUST ask for the master password first. Turning it off SHALL remove the master password: none is kept on this computer, and when signed in to an account the removal SHALL reach the account's workspace so other computers drop it too.

#### Scenario: Off with the right password

- **WHEN** the user switches the lock off and enters the right master password in "Turn off security controls"
- **THEN** security controls go off, the sidebar lock button disappears and no master password is stored any more

#### Scenario: Off with a wrong password

- **WHEN** the user enters a wrong password in "Turn off security controls"
- **THEN** security controls stay on, the password is kept and the dialog shows "That isn't your current password."

#### Scenario: Removal while signed in

- **WHEN** the user switches the lock off on one computer while signed in to an account
- **THEN** the other computers signed in to that account also have security controls off and no master password once they sync

#### Scenario: Password kept by an older version

- **WHEN** the app starts, or a workspace arrives from the account, with security controls off but a master password still stored
- **THEN** that password is removed, so switching the lock on asks for a new one
