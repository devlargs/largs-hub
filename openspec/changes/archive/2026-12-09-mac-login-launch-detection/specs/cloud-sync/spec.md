## MODIFIED Requirements

### Requirement: Launch at login never takes the account

The app MUST NOT take the account from another computer when the system started it at sign-in, showing the remote lock screen instead. A launch the user started, or submitting the sign-in or create-account form, SHALL take the account. On Windows the app SHALL recognise its own launch at sign-in. On macOS it SHALL treat a launch as one at sign-in when the system reports that the app was opened at login, or when Launch at startup is on and the app started within five minutes of the user's Mac session beginning (the later of the computer starting up and the user logging in).

#### Scenario: Computer boots while another is in use

- **WHEN** Launch at startup starts the app while another computer holds the account
- **THEN** this computer shows the remote lock screen and the other keeps working

#### Scenario: Mac started at login without the system reporting it

- **WHEN** Launch at startup is on, the user logs in to their Mac, macOS starts Largs Hub without reporting that it was opened at login, and another computer holds the account
- **THEN** the Mac shows the remote lock screen and the other computer keeps the account until someone on the Mac picks "Use Largs Hub here"

#### Scenario: User opens the app

- **WHEN** the user opens the app themselves while another computer holds the account
- **THEN** this computer takes the account and the other one locks

#### Scenario: User opens the app on a Mac later in the day

- **WHEN** Launch at startup is on and the user opens Largs Hub on their Mac more than five minutes after logging in, while another computer holds the account
- **THEN** the Mac takes the account and the other one locks
