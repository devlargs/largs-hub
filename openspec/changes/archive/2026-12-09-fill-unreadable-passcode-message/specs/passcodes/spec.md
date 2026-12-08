## ADDED Requirements

### Requirement: Unreadable passcode when filling

When the user picks a passcode to fill, from the right-click "Fill passcode" submenu or from the menu under a login field, and that passcode can't be decrypted on this computer, the app SHALL type nothing and SHALL show "This passcode can't be read on this computer. Edit it and enter it again.", the same explanation Copy gives.

#### Scenario: Fill from the right-click menu

- **WHEN** the user right-clicks a password field, opens Fill passcode and picks a passcode saved under another user account
- **THEN** nothing is typed into the field
- **AND** a message says "This passcode can't be read on this computer. Edit it and enter it again."

#### Scenario: Fill from the login-field menu

- **WHEN** the user clicks into a password field and picks "Fill passcode: <name>" for a passcode that can't be decrypted
- **THEN** nothing is typed into the field
- **AND** the same message is shown

#### Scenario: Readable passcode

- **WHEN** the user picks a passcode that decrypts
- **THEN** it is typed into the field and no message is shown
