## MODIFIED Requirements

### Requirement: Launch at startup

The app SHALL offer "Launch at startup" in Settings → General (off by default); turning it on SHALL register Largs Hub to open when the user signs in to Windows or to their Mac, and turning it off SHALL remove that registration. The toggle SHALL show whether the system will actually open Largs Hub at sign-in, read from the operating system each time Settings loads, not the last value the app saved: a login item removed or turned off outside the app (Windows Settings → Apps → Startup or Task Manager; macOS System Settings → Login Items) SHALL show as off, and so SHALL one waiting for the user's approval on macOS. After the user changes the toggle, the app SHALL read the login item back and show and save that result, so a registration that didn't take shows as off. On Windows only, an installed build SHALL, at each start, add its launched-at-login argument to an enabled login entry that lacks it, and MUST NOT re-create an entry the user removed or turn on one they turned off. When the setting changes on another computer signed in to the same account, it SHALL be applied here too.

#### Scenario: Turning it on

- **WHEN** the user turns on "Launch at startup" and later signs in to the computer
- **THEN** Largs Hub opens by itself

#### Scenario: Turning it off

- **WHEN** the user turns off "Launch at startup"
- **THEN** Largs Hub no longer opens at sign-in

#### Scenario: Login item removed outside the app

- **WHEN** "Launch at startup" was on, the user removes or turns off Largs Hub's login item in Windows settings, Task Manager or macOS Login Items, and then opens Settings → General
- **THEN** "Launch at startup" shows off

#### Scenario: Removed entry stays removed on Windows

- **WHEN** the user removed Largs Hub's startup entry in Windows settings and opens an installed Largs Hub again
- **THEN** the app does not register the entry again

#### Scenario: Registration didn't take

- **WHEN** the user turns on "Launch at startup" but the system doesn't register the login item
- **THEN** the toggle shows off

#### Scenario: Changed on another computer

- **WHEN** "Launch at startup" is turned on on another computer signed in to the same account
- **THEN** this computer registers itself to open at sign-in too
