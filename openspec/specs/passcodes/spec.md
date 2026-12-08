# passcodes Specification

## Purpose

Lets the user save PINs, passwords and other codes in Settings → Passcodes and have the app type them into a service's sign-in fields, without a saved passcode ever being shown again.

## Requirements

### Requirement: Saving a passcode

Settings → Passcodes SHALL let the user add a passcode with a name, an optional username, the passcode itself, and the service it is offered in ("Offer it in"), which may be one service or "All services". The app MUST require a name and, for a new entry, a passcode. It SHALL keep the passcode exactly as typed, spaces included, and trim the name and username. Names are limited to 80 characters, usernames to 200, passcodes to 1000, and at most 200 passcodes can be saved.

#### Scenario: Adding one

- **WHEN** the user clicks Add passcode, fills in a name and a passcode, picks a service and saves
- **THEN** the passcode appears in the list under its name, with its username and the service it is offered in

#### Scenario: Missing fields

- **WHEN** the user saves without a name, or a new entry without a passcode
- **THEN** the dialog shows "Give it a name." or "Enter the passcode." and nothing is saved

#### Scenario: Limit reached

- **WHEN** 200 passcodes are saved and the user adds another
- **THEN** it is refused with "You can save up to 200 passcodes."

#### Scenario: Service removed meanwhile

- **WHEN** the chosen service was removed while the dialog was open
- **THEN** saving is refused with "That service no longer exists."

### Requirement: A saved passcode is never shown again

The app MUST NOT show a saved passcode in Settings once it is saved. The list SHALL show only names, usernames and services, and editing an entry SHALL start with an empty passcode field; leaving it empty keeps the saved passcode, and typing a new one replaces it.

#### Scenario: Editing without retyping

- **WHEN** the user edits a passcode's name and leaves the passcode field empty
- **THEN** the name changes and the saved passcode stays as it was

#### Scenario: Replacing the passcode

- **WHEN** the user types a new passcode while editing
- **THEN** the new passcode replaces the old one

### Requirement: Deleting a passcode

Each saved passcode SHALL have a Delete action that asks for confirmation ("Delete passcode?") and then removes it for good.

#### Scenario: Confirmed delete

- **WHEN** the user clicks Delete on a passcode and confirms
- **THEN** it is removed from the list and is no longer offered in any service

### Requirement: Folded list

The saved-passcode list SHALL start folded each time Settings opens, showing only its heading and count, and SHALL show the entries when the user unfolds it.

#### Scenario: Opening Settings

- **WHEN** the user opens Settings → Passcodes
- **THEN** the list of passcodes is folded until the user clicks Saved passcodes

### Requirement: A removed service's passcodes are kept

When a service is removed, the passcodes saved for it SHALL be kept and offered in all services instead.

#### Scenario: Removing a service

- **WHEN** the user removes a service that has passcodes saved for it
- **THEN** those passcodes stay in the list, now offered in "All services"

### Requirement: Offer under sign-in fields

When the user clicks into a password field, or a username-like field next to a password field, the app SHALL open a menu right under it listing the passcodes saved for that service or another service on the same website, its own first, then by name. A password field offers "Fill passcode: <name>"; a username field offers "Fill username: <name>" for entries with a username. Passcodes for "All services" MUST NOT be offered this way.

#### Scenario: Clicking a password field

- **WHEN** the user clicks into the password field of a sign-in page in a service that has passcodes saved for it
- **THEN** a menu opens under the field listing those passcodes

#### Scenario: Sign-in form inside an embedded frame

- **WHEN** the user clicks into the password or username field of a sign-in form that sits inside an embedded frame, including one from another website or nested inside another frame
- **THEN** the same menu opens right under that field

#### Scenario: Renamed copy of the same site

- **WHEN** a passcode is saved for one service and the user signs in on another service pointing at the same website
- **THEN** the passcode is offered there too, after that service's own

#### Scenario: Search box

- **WHEN** the user clicks into a text field on a page with no password field
- **THEN** no menu opens

### Requirement: When the sign-in offer opens

The sign-in field menu SHALL open at most once per field per page load, and MUST NOT open while the workspace is locked, while the app window is in the background, or for a service that isn't on screen.

#### Scenario: Focused again

- **WHEN** the user closes the menu and clicks into the same field again on the same page
- **THEN** the menu does not open again

### Requirement: Fill passcode from the right-click menu

Right-clicking any editable field in a service SHALL offer a "Fill passcode" submenu listing the passcodes saved for that service, then those for other services on the same website, then those saved for all services, each group by name. An entry with a username SHALL offer a choice of "Fill passcode" or "Fill username". The submenu MUST NOT appear while the workspace is locked or when no passcode applies.

#### Scenario: Right-click in a field

- **WHEN** the user right-clicks a text field in a service and picks a passcode under Fill passcode
- **THEN** that passcode is typed into the field

#### Scenario: Username choice

- **WHEN** the user picks an entry that has a username and chooses Fill username
- **THEN** the username is typed into the field instead of the passcode

### Requirement: Typed key by key

The app SHALL type a filled passcode or username into the focused field one key press per character, with a short gap between keys, so a code split across separate one-character boxes fills too. A passcode SHALL be decrypted only when the user picks it, not when a menu opens.

#### Scenario: PIN split across boxes

- **WHEN** the user fills a 6-digit PIN into the first of six one-digit boxes that move focus as you type
- **THEN** each digit lands in its own box

### Requirement: Copy with clipboard clearing

Each saved passcode SHALL have a Copy action that puts the passcode on the clipboard, shows "Copied" briefly, and clears the clipboard 30 seconds later if it still holds that passcode. If something else has been copied since, the clipboard MUST be left alone.

#### Scenario: Copy and wait

- **WHEN** the user copies a passcode and copies nothing else
- **THEN** the clipboard is empty 30 seconds later

#### Scenario: Something else copied

- **WHEN** the user copies a passcode and then copies other text within 30 seconds
- **THEN** the other text stays on the clipboard

#### Scenario: Unreadable passcode

- **WHEN** a passcode can't be decrypted on this computer (saved under another user account)
- **THEN** Copy shows "This passcode can't be read on this computer. Edit it and enter it again."

### Requirement: Encrypted on the computer when signed out

While not signed in to a Largs Hub account, each passcode SHALL be stored on the computer only encrypted: on Windows with the user account's data protection, on macOS with a key the app keeps itself. Names and usernames are not encrypted. If the computer can't encrypt, saving a passcode MUST be refused and Settings SHALL say none can be saved.

#### Scenario: Encryption unavailable on Windows

- **WHEN** Windows data protection is unavailable
- **THEN** Settings shows "This computer can't encrypt passcodes right now, so none can be saved." and Add passcode is not offered

### Requirement: No Keychain on macOS

On macOS the app MUST NOT use the Keychain, for passcodes or for the services' logins, so macOS never asks for the login password because of them, including after an update.

#### Scenario: macOS after an update

- **WHEN** the app is updated on macOS and saved passcodes are used
- **THEN** macOS does not ask for the login password

### Requirement: Stored in the account when signed in

While signed in to a Largs Hub account, passcodes SHALL be kept in the account instead of on the computer, and deleting one SHALL say it is removed from the account on every computer. Settings SHALL say when passcodes are waiting for the first sync or need the account password before they can be shown.

#### Scenario: Deleting while signed in

- **WHEN** the user deletes a passcode while signed in
- **THEN** the confirmation says it will be removed from the account, on every computer

### Requirement: Behind the workspace lock

While the workspace is locked, the app MUST NOT list, save, delete, copy or fill passcodes, and MUST NOT offer them in any service.

#### Scenario: Locked workspace

- **WHEN** the workspace is locked
- **THEN** no passcode menu opens in any service and passcode actions are refused with "Unlock the workspace first."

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
