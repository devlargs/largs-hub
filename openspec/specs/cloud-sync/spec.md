# cloud-sync Specification

## Purpose

Optional Largs Hub accounts that keep a person's services and settings in sync between their Windows and Mac computers, with one computer using the account at a time and saved passcodes kept end to end encrypted in the account.

## Requirements

### Requirement: Accounts are optional and depend on the build

The app SHALL work fully without an account. When the build was made without the cloud configuration, the app MUST switch the account feature off: Settings → Account SHALL only say "Cloud sync isn't set up in this build.", nothing SHALL contact the sync server, and the computer SHALL behave as signed out, including running its own scheduled automation.

#### Scenario: Build without cloud configuration

- **WHEN** the user opens Settings → Account in a build that has no cloud configuration
- **THEN** the section shows "Cloud sync isn't set up in this build."
- **AND** no sign-in form is offered

#### Scenario: Signed out

- **WHEN** the user has never signed in
- **THEN** services, settings and passcodes stay on this computer only and the app works as usual

### Requirement: Account form modes

The app SHALL show, in Settings → Account while signed out, a form with three modes: Sign in (email and password), Create account (email, password, confirm password) and Forgot password (email only), with links "Create account", "Forgot password?", "I already have an account" and "Back to sign in" to move between them. Switching modes MUST clear the password fields and any message.

#### Scenario: Switching to create account

- **WHEN** the user clicks "Create account" on the sign-in form
- **THEN** a confirm-password field appears, the submit button reads "Create account", and the password fields are empty

### Requirement: Account form progress

The app SHALL disable the account form's fields and buttons while a request is in progress, with the submit button reading "Please wait…". While a remembered sign-in is still being checked at start, the Account section SHALL show "Checking your account…" instead of the form.

#### Scenario: Submitting

- **WHEN** the user submits the form
- **THEN** the inputs are disabled and the button reads "Please wait…" until the result arrives

### Requirement: Creating an account

The app SHALL create an account from an email and a password of at least 8 characters entered twice, ignoring spaces around the email. Before contacting the server it MUST reject a malformed email with "That email doesn't look right.", a password under 8 characters with "Use at least 8 characters.", and a mismatched confirmation with "The passwords don't match.". A successful creation SHALL sign in and take the account for this computer.

#### Scenario: Password too short

- **WHEN** the user tries to create an account with a 7-character password
- **THEN** the form shows "Use at least 8 characters." and no account is created

#### Scenario: Passwords differ

- **WHEN** the password and confirmation don't match
- **THEN** the form shows "The passwords don't match."

#### Scenario: Email already registered

- **WHEN** the server reports the email is already in use
- **THEN** the form shows "An account with this email already exists."

### Requirement: Signing in

The app SHALL sign in with an email and password. It MUST reject a malformed email with "That email doesn't look right." and an empty password with "Enter your password." before contacting the server. A sign-in SHALL be remembered across restarts on this computer until the user signs out.

#### Scenario: Wrong credentials

- **WHEN** the server rejects the email or password
- **THEN** the form shows "Wrong email or password." without saying which one was wrong

#### Scenario: Restart while signed in

- **WHEN** the user quits and reopens the app while signed in
- **THEN** the app is still signed in to the same account without asking for the password

### Requirement: Account error messages

The app SHALL turn server errors into fixed sentences that never contain anything the user typed: too many attempts gives "Too many attempts. Try again in a few minutes.", no network gives "Can't reach the server. Check your connection.", and any unrecognised error gives "Something went wrong. Try again.".

#### Scenario: Offline sign-in

- **WHEN** the user tries to sign in with no network connection
- **THEN** the form shows "Can't reach the server. Check your connection."

#### Scenario: Unknown error

- **WHEN** the server returns an error the app doesn't recognise
- **THEN** the form shows "Something went wrong. Try again."

### Requirement: Password reset by email

The app SHALL send a password reset email from the Forgot password mode and MUST show "If an account exists for that email, a reset link is on its way." when the request succeeds or fails only because no usable account exists for the email, so the form never reveals which emails have accounts. Every other failure SHALL be shown as an error: a malformed email ("That email doesn't look right."), a network failure ("Can't reach the server. Check your connection."), rate limiting ("Too many attempts. Try again in a few minutes.") and any error the app doesn't recognise ("Something went wrong. Try again.").

#### Scenario: Unknown email

- **WHEN** the user requests a reset for an email that has no account
- **THEN** the form shows "If an account exists for that email, a reset link is on its way."

#### Scenario: Reset while offline

- **WHEN** the user requests a reset with no network connection
- **THEN** the form shows "Can't reach the server. Check your connection."

#### Scenario: Too many reset requests

- **WHEN** the server refuses the reset because of too many requests
- **THEN** the form shows the error "Too many attempts. Try again in a few minutes." and does not say a reset link is on its way

#### Scenario: Unexpected reset failure

- **WHEN** the server refuses the reset with an error the app doesn't recognise
- **THEN** the form shows the error "Something went wrong. Try again."

### Requirement: Account section while signed in

The app SHALL show, while signed in, the account's email, "This device: <computer name> (<Windows|macOS|Linux>)", a Sign out button, and a Sync row with a "Sync now" button and a status line. On macOS a trailing ".local" SHALL be dropped from the computer name.

#### Scenario: Sync now

- **WHEN** the user clicks "Sync now"
- **THEN** the button reads "Syncing…" while the workspace is synced with the account

### Requirement: Sync status line

The app SHALL show the sync state as "Syncing…", "Signing in…", "Offline. Changes will sync when you're back online.", "Sync error: <reason>" (in red), "Up to date", or "Last synced <when>", where <when> is "just now" under 45 seconds, then "<n> min ago", "<n> hour(s) ago" or "<n> day(s) ago". The line SHALL refresh at least every 30 seconds.

#### Scenario: Recently synced

- **WHEN** the last successful sync was 3 minutes ago
- **THEN** the Sync row reads "Last synced 3 min ago"

### Requirement: Signing out

The app SHALL ask "Sign out?" ("This computer stops syncing with <email>. Your services stay here, and you can sign in again any time.") before signing out from Settings → Account. Signing out MUST stop syncing, keep the services and settings on this computer, and remove the account's passcodes from it. When this computer holds the account and the server is reachable, it SHALL let go of the account so another computer can use it.

#### Scenario: Confirmed sign-out

- **WHEN** the user confirms Sign out
- **THEN** the Account section shows the sign-in form again and the sidebar's services are unchanged

#### Scenario: Another computer was waiting

- **WHEN** a computer locked by this one is open and this computer signs out while online
- **THEN** the other computer takes the account and unlocks without the user choosing "Use Largs Hub here"

### Requirement: What syncs

The app SHALL keep in the account: the services (order, names, addresses, switches, icons, zoom), every General setting, the download settings, the privacy cover settings, the workspace lock (on/off, master password, lock delay, auto-lock), debug mode, the window size and maximized state, message lists, recent emojis, automation panel settings, scheduled automations with their auto-stops, and the passcodes (encrypted).

#### Scenario: New computer

- **WHEN** the user signs in on a second computer that has no services
- **THEN** the same services come back in the same order with the same names, addresses and switches

### Requirement: What never syncs

The app MUST NOT sync the window's position, the last active service, the web apps' own logins and cookies, wrong-password attempt counts, or this computer's identity.

#### Scenario: Web app logins

- **WHEN** the services arrive on a new computer
- **THEN** each web app has to be signed in to again on that computer

#### Scenario: Window position

- **WHEN** the window is moved on one computer
- **THEN** the window position on other computers is not changed

### Requirement: Pushing local changes

The app SHALL push a change to a synced setting about 2 seconds after the last change, so a burst of changes is sent once. A change that leaves the synced workspace identical to what was last synced MUST NOT be pushed, changes written while applying the account's copy MUST NOT be pushed back, and nothing SHALL be pushed before this computer's first sync with the account has finished.

#### Scenario: Several quick changes

- **WHEN** the user toggles three settings within one second
- **THEN** a single push happens about 2 seconds after the last toggle

#### Scenario: Change reverted

- **WHEN** the user changes a setting and changes it back within 2 seconds
- **THEN** nothing is pushed

### Requirement: Workspace size limit

The app SHALL refuse to push a workspace larger than 900,000 bytes, measured as the UTF-8 encoding of the workspace, and MUST show "Sync error: Your workspace is too large to sync." instead.

#### Scenario: Oversized workspace

- **WHEN** the workspace grows past the size limit
- **THEN** the Sync row shows "Sync error: Your workspace is too large to sync." and the account's copy is not overwritten

#### Scenario: Non-ASCII text counts by its encoded size

- **WHEN** the workspace is under 900,000 characters but over 900,000 bytes in UTF-8 (for example long automation messages in Chinese, Japanese or Thai, or emoji)
- **THEN** the push is refused with "Sync error: Your workspace is too large to sync." rather than being sent and failing with "Couldn't save your workspace to your account."

### Requirement: Download folder across computers

The app SHALL sync the download folder as a location inside the home folder, so `C:\Users\you\Downloads\Hub` on Windows becomes `<home>/Downloads/Hub` on a Mac, creating it when missing; if it can't be created, the computer MUST keep its own folder. A folder outside the home folder, or the home folder itself, MUST NOT be synced. The system default folder SHALL sync as the default.

#### Scenario: Folder inside the home folder

- **WHEN** a Windows computer sets the download folder to `C:\Users\you\Downloads\Hub`
- **THEN** a signed-in Mac uses `<home>/Downloads/Hub` and creates it if needed

#### Scenario: Folder on another drive

- **WHEN** a computer sets the download folder to `D:\Downloads`
- **THEN** other computers keep their own download folder

### Requirement: Unsafe download folders from the account

The app MUST ignore, and keep this computer's own folder, when the account's download folder would leave the home folder, point into app data (`AppData` or `Library`) or a hidden folder, contain characters Windows doesn't allow in folder names, or exceed 400 characters.

#### Scenario: Folder in app data

- **WHEN** the account's download folder points under `Library` or `AppData`
- **THEN** this computer ignores it and keeps its own folder

### Requirement: Window size across computers

The app SHALL sync the window's size, but not its position, and whether it is maximized. A size from the account SHALL be used the next time the window opens, never by resizing an open window, and MUST be clamped to at least 480 by 600 and at most 16,384 per side, falling back to 1200 by 800 when missing or invalid.

#### Scenario: Resized on another computer

- **WHEN** the window is resized on another computer while this one is open
- **THEN** this window keeps its current size and opens at the new size next time

### Requirement: Custom icons across computers

The app SHALL carry uploaded service icons with the account so a service shows the same picture everywhere. A service whose icon file isn't available on a computer SHALL show its built-in icon there, and a computer that already has a service's custom icon MUST keep it when the account's copy lacks it.

#### Scenario: Icon on a second computer

- **WHEN** a custom icon is uploaded for a service on one computer
- **THEN** another signed-in computer shows the same icon for that service

### Requirement: Custom icon size limits

The app SHALL scale an icon too large to sync as it is (over 96,000 characters encoded) down to 128, 96 or 64 pixels on its longest side when it is a PNG or JPEG. An icon that still doesn't fit, or a large GIF, WebP, SVG or ICO, MUST stay only on the computer it was uploaded on. All icons together MUST fit in 450,000 characters; icons beyond that are not synced.

#### Scenario: Large PNG icon

- **WHEN** a service has a large PNG icon uploaded on one computer
- **THEN** another signed-in computer shows the same icon, scaled down

#### Scenario: Icon that can't sync

- **WHEN** a very large SVG icon is uploaded on one computer
- **THEN** other computers show that service's built-in icon

### Requirement: Checking the account's copy

The app SHALL check a workspace read from the account before using it: invalid or duplicate services MUST be dropped one by one, invalid values SHALL fall back to defaults, and a setting missing from the account's copy SHALL keep this computer's value. A copy that isn't a workspace or has a newer format MUST NOT be applied, and the Sync row SHALL show "Sync error: The account's workspace couldn't be read.".

#### Scenario: Copy from an older version

- **WHEN** the account's copy was saved by a version without the lock settings
- **THEN** this computer's lock settings are kept, not switched off

#### Scenario: Newer format

- **WHEN** the account's workspace has a format this version doesn't know
- **THEN** nothing is applied and the Sync row shows an error

### Requirement: Lock settings from the account are checked harder

The app MUST NOT let a workspace lock arrive switched on without a master password, and MUST refuse a master password from the account whose hashing costs exceed what the app itself would use; in that case this computer keeps its own master password.

#### Scenario: Lock without password

- **WHEN** the account's copy has the lock on but no master password
- **THEN** the lock is applied as off

### Requirement: Applying the account's workspace

The app SHALL apply a workspace from the account as the same local changes would apply: services removed in the account are removed here with their logins, services with a new address or switched off are reloaded or closed, services added elsewhere SHALL load in the background when "Wake services automatically" is on, and tray, privacy, zoom, lock, Launch at startup and debug mode changes take effect at once.

#### Scenario: Service removed elsewhere

- **WHEN** a service is removed on another computer and the change reaches this one
- **THEN** the service disappears from the sidebar here and its login data is removed

#### Scenario: Lock switched off elsewhere

- **WHEN** the workspace lock is switched off on another computer while this one shows the password lock screen
- **THEN** the lock screen here comes down

### Requirement: Live changes from another computer

The app SHALL apply changes another computer writes to the account while this computer holds it, as they arrive.

#### Scenario: Late change from another computer

- **WHEN** another computer's last change reaches the account after this computer took it
- **THEN** that change is applied here

### Requirement: First sync on a computer

The app SHALL, the first time a computer syncs with an account: make this computer's workspace the account's when the account has none; and take the account's workspace without asking when this computer has synced with the account before or has no services. Otherwise it MUST ask which workspace to keep. Passcodes already in the account MUST be kept whichever workspace is chosen.

#### Scenario: New account

- **WHEN** the first computer signs in to a newly created account
- **THEN** its workspace is saved to the account

#### Scenario: Empty computer

- **WHEN** a computer with no services signs in to an account that has a workspace
- **THEN** the account's workspace is applied without asking

### Requirement: Choosing which workspace to keep

The app SHALL ask in a dialog above the services, titled "Your account already has a workspace" and naming the computer it was last saved from, offering "Use my account's workspace" (replaces this computer's services and settings, removing services not in the account with their logins), "Replace my account's workspace with this computer's" (overwrites it on every computer), and "Cancel and sign out". Closing the dialog without choosing MUST count as Cancel.

#### Scenario: Both have services

- **WHEN** a computer with services signs in for the first time to an account that already has a workspace
- **THEN** the "Your account already has a workspace" dialog is shown

#### Scenario: Cancel

- **WHEN** the user chooses "Cancel and sign out" or dismisses the dialog
- **THEN** the computer is signed out and its workspace is unchanged

### Requirement: Offline behaviour

The app SHALL keep working normally while offline. Changes made offline MUST be pushed when the network returns, and a first sync that couldn't reach the server SHALL complete once online. The app MUST NOT lock itself on account information it last saw while offline; only a live answer from the server can lock it. An offline launch SHALL use the account unless the system started the app at sign-in.

#### Scenario: Change while offline

- **WHEN** the user changes a setting with no connection
- **THEN** the Sync row shows "Offline. Changes will sync when you're back online." and the change is pushed when the connection returns

#### Scenario: Offline launch

- **WHEN** the app starts offline while another computer last held the account
- **THEN** this computer is not locked until the server confirms another computer is using the account

### Requirement: One computer at a time

The app SHALL let only one computer use an account at a time. When another computer takes it, this computer MUST lock with a full-window screen "Largs Hub is open on another device" stating "<computer name> (<OS>) is using this account. Your services are paused here." ("another computer" when the name is unknown). While it shows, all services MUST be hidden and syncing from this computer SHALL stop.

#### Scenario: Signing in elsewhere

- **WHEN** the same account starts being used on a second computer
- **THEN** the first computer shows "Largs Hub is open on another device" naming the second computer and hides its services

### Requirement: Remote lock and the password lock

The app SHALL apply the remote lock whether or not the workspace lock (security controls) is on, and SHALL show it ahead of the password lock screen. The master password MUST NOT clear the remote lock.

#### Scenario: Password lock also on

- **WHEN** this computer is both password-locked and in use elsewhere
- **THEN** the remote lock screen is shown, and the password screen follows only after this computer takes the account back

### Requirement: Taking the account back

The app SHALL offer "Use Largs Hub here" on the remote lock screen, which MUST take the account for this computer (the other computer locks), load the account's latest workspace, then unlock, reading "Switching…" meanwhile. If the server can't be reached within 10 seconds it SHALL show "Can't reach the server. Check your connection." and stay locked. A computer that has never synced with the account SHALL unlock first so the workspace choice can be shown.

#### Scenario: Use here

- **WHEN** the user clicks "Use Largs Hub here"
- **THEN** the other computer locks and this one unlocks with the latest workspace

#### Scenario: Offline claim

- **WHEN** the user clicks "Use Largs Hub here" without a connection
- **THEN** the screen shows "Can't reach the server. Check your connection." and stays locked

### Requirement: Signing out from the remote lock screen

The app SHALL offer "Sign out on this device" on the remote lock screen. Choosing it MUST sign this computer out (showing "Signing out…"), remove the lock and keep this computer's services and settings, without taking the account from the other computer. If signing out fails it SHALL show "Couldn't sign out. Try again.".

#### Scenario: Sign out instead

- **WHEN** the user clicks "Sign out on this device"
- **THEN** the lock screen closes, the app is signed out, and the other computer keeps the account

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

### Requirement: Passcodes kept in the account

The app SHALL, while signed in, keep saved passcodes only in the account, end to end encrypted with a key that only the account password unlocks, so the sync server can't read them. Passcodes saved on this computer before signing in MUST move into the account, and off this computer, once the account's passcodes are unlocked.

#### Scenario: Passcodes saved before signing in

- **WHEN** a computer with saved passcodes signs in and unlocks the account's passcodes
- **THEN** those passcodes join the account's list and are removed from this computer's own storage

#### Scenario: Signing out

- **WHEN** the user signs out
- **THEN** the account's passcodes are no longer available on this computer and remain in the account

### Requirement: Passcode unlock is remembered

The app SHALL unlock the account's passcodes automatically when the user signs in with the form, and SHALL remember the unlocked key on this computer, encrypted, so later starts don't ask again. The key MUST be forgotten on sign-out or when switching accounts.

#### Scenario: Restart after signing in

- **WHEN** the user signed in with the form and restarts the app
- **THEN** the account's passcodes are available without entering the password

### Requirement: Passcodes while locked

The app MUST refuse to save a passcode while the account's passcodes are locked, with "Unlock your passcodes with your account password first.". Before this computer's first sync, Settings → Passcodes SHALL say "Your passcodes will appear once this computer has synced with your account.".

#### Scenario: Saving while locked

- **WHEN** the user tries to save a passcode before unlocking the account's passcodes
- **THEN** the save fails with "Unlock your passcodes with your account password first."

### Requirement: Unlocking passcodes with the account password

The app SHALL ask for the account password in Settings → Passcodes ("Unlock passcodes") when the account's passcodes aren't unlocked on this computer. A wrong password MUST show "That isn't your account password.", and unlocking MUST be refused with "Unlock the workspace first." while the workspace is locked.

#### Scenario: Wrong account password

- **WHEN** the user enters a wrong password to unlock passcodes
- **THEN** the form shows "That isn't your account password."

### Requirement: Starting passcodes over after a reset

The app SHALL, when the account password is correct but the passcodes were saved under an earlier password (reset by email), say so and offer "Start over with no passcodes". After confirmation ("Start over?"), it MUST delete the old passcodes from the account and start an empty list under the current password.

#### Scenario: Password was reset

- **WHEN** the user unlocks with the new password after a reset by email
- **THEN** the form explains the passcodes were saved under an earlier password and offers "Start over with no passcodes"

### Requirement: Scheduled automation runs only on the active computer

The app SHALL run scheduled automations only on the computer that holds the account. A signed-in computer that just started MUST wait for its first sync before running any; another computer taking the account SHALL pause them here (they stay saved); taking it back or signing out SHALL restart them from what is saved; a task list changed from the account SHALL restart them. Without an account, tasks run once the window loads.

#### Scenario: Other computer takes over

- **WHEN** another computer takes the account while a scheduled message task is running here
- **THEN** the task stops running here and runs on the other computer

#### Scenario: Launch while signed in

- **WHEN** a signed-in computer starts
- **THEN** no scheduled task runs until the first sync with the account has finished
