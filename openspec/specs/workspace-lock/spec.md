# workspace-lock Specification

## Purpose

An optional master password that puts the whole workspace behind a lock screen, so people at the computer can't see or use the services. It is a screen lock, not encryption of anything stored on the computer.

## Requirements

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

### Requirement: New master password rules

A new master password MUST be at least 4 characters long and MUST match its confirmation. The app SHALL reject an empty password with "Enter a password.", a short one with "Use at least 4 characters.", and a mismatched confirmation with "The two passwords don't match.". These rules SHALL be checked before the current password, so a typo in the new password never counts as a wrong attempt.

#### Scenario: Too short

- **WHEN** the user submits a new password of 3 characters
- **THEN** the dialog shows "Use at least 4 characters." and nothing is saved

#### Scenario: Four characters is enough

- **WHEN** the user submits a 4-character password with a matching confirmation
- **THEN** it is accepted

#### Scenario: Confirmation differs

- **WHEN** the password and confirmation don't match
- **THEN** the dialog shows "The two passwords don't match." and no wrong-password attempt is recorded

### Requirement: Master password is never kept in readable form

The app SHALL store only a salted hash of the master password, never the password itself, so it can't be read back or recovered, only replaced.

#### Scenario: Forgotten password

- **WHEN** the user has forgotten the master password
- **THEN** the app offers no way to read or recover it

### Requirement: Changing the master password

While security controls are on, Settings → Security SHALL offer "Change Master Password", which MUST ask for the current password plus a new password and its confirmation, and SHALL replace the password only when the current one is right.

#### Scenario: Right current password

- **WHEN** the user enters the right current password and a valid new pair
- **THEN** the new password replaces the old one and the workspace stays unlocked

#### Scenario: Wrong current password

- **WHEN** the user enters a wrong current password
- **THEN** the dialog shows "That isn't your current password." (or the wait message once attempts are throttled) and the password is unchanged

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

### Requirement: Wrong-password backoff

Every master-password check (unlocking, turning security controls off, changing the password) SHALL share one wrong-attempt counter. The first four wrong passwords MUST be allowed with no wait; the fifth SHALL block attempts for 30 seconds, and each wrong one after that SHALL double the wait, up to one hour. While blocked, every attempt MUST be refused unchecked, even the right password.

#### Scenario: Fifth wrong password

- **WHEN** the user enters a wrong password for the fifth time in a row
- **THEN** further attempts are refused with "Too many attempts. Try again in 30 seconds."

#### Scenario: Doubling wait

- **WHEN** the user enters a sixth wrong password after the first wait has run out
- **THEN** attempts are blocked for 60 seconds

#### Scenario: Right password during the wait

- **WHEN** the user enters the right password while a wait is still running
- **THEN** it is refused and the workspace stays locked

### Requirement: Backoff persistence

The wrong-attempt counter MUST survive a relaunch, and a right password SHALL clear it. Only one password check SHALL run at a time; an attempt made while one is being checked is refused with "Still checking the last attempt.".

#### Scenario: Relaunching doesn't reset the wait

- **WHEN** the user quits and reopens the app during a wait
- **THEN** the wait and the count of wrong passwords still apply

#### Scenario: Right password clears the count

- **WHEN** the user enters the right password once any wait is over
- **THEN** the wrong-attempt count goes back to zero

### Requirement: Lock on launch

With security controls on and a master password set, every launch of the app SHALL start at the lock screen, however the app was last left.

#### Scenario: Fresh launch

- **WHEN** the app starts with security controls on
- **THEN** the lock screen is shown before any service

### Requirement: Lock when the computer locks

With security controls on and "Don't lock automatically" off, the app SHALL lock the workspace immediately when the operating system's lock screen comes up (Windows and macOS), without waiting for any countdown.

#### Scenario: Locking the computer

- **WHEN** the user locks their Windows or macOS session while the app is open and unlocked
- **THEN** the workspace is locked by the time the computer is unlocked again

### Requirement: Lock after being minimized for a while

With security controls on and "Don't lock automatically" off, minimizing or hiding the window (to the tray on Windows, the menu bar on macOS) SHALL start a countdown of the "Lock after" delay: 5, 10 or 30 minutes, default 10. Coming back in time SHALL cancel it silently; coming back later SHALL show the lock screen. A second minimize MUST NOT restart the countdown, and a computer that slept through it MUST lock when the window comes back.

#### Scenario: Back in time

- **WHEN** the window is minimized and restored after 3 minutes with a 10-minute delay
- **THEN** the workspace is shown with no password prompt

#### Scenario: Back too late

- **WHEN** the window has stayed minimized or hidden for longer than the Lock after delay
- **THEN** the workspace locks, and the lock screen is shown when the window comes back

#### Scenario: Changing the delay

- **WHEN** the user changes Lock after while a countdown is running
- **THEN** the countdown follows the new delay

### Requirement: Lock button

While security controls are on and a master password is set, the sidebar SHALL show a lock button that locks the workspace immediately. The lock button MUST work even when "Don't lock automatically" is on.

#### Scenario: Pressing the lock button

- **WHEN** the user presses the sidebar lock button
- **THEN** the lock screen is shown straight away

#### Scenario: No lock without a password

- **WHEN** security controls are off
- **THEN** the sidebar shows no lock button

### Requirement: Don't lock automatically

While security controls are on, Settings → Security SHALL offer "Don't lock automatically". When it is on, the workspace MUST NOT lock after being minimized or hidden, nor when the computer locks, and any countdown already running SHALL be dropped; the lock on launch and the lock button SHALL still work. The Lock after choice SHALL be disabled while it is on.

#### Scenario: Minimized with automatic locking off

- **WHEN** "Don't lock automatically" is on and the window stays minimized past the Lock after delay
- **THEN** the workspace is not locked when the window comes back

#### Scenario: Launch still locks

- **WHEN** the app is relaunched with "Don't lock automatically" on
- **THEN** it still starts at the lock screen

### Requirement: Unlocking

The lock screen SHALL cover the whole window, show "Workspace locked" with a master password field, and unlock only with the right master password. A wrong password SHALL show "Wrong password." and clear the field. While attempts are blocked the field and button MUST be disabled and the screen SHALL count the remaining wait down.

#### Scenario: Right password

- **WHEN** the user enters the right master password and presses Unlock
- **THEN** the lock screen goes away and the workspace is shown as it was

#### Scenario: Blocked

- **WHEN** attempts are blocked by the wrong-password backoff
- **THEN** the lock screen shows "Too many attempts. Try again in N seconds." (or minutes), counting down, with the field disabled until the wait ends

### Requirement: Settings can't be changed while locked

While the workspace is locked, the app MUST refuse to turn security controls on or off, change the Lock after delay, change "Don't lock automatically" or change the master password; unlocking is the only way forward.

#### Scenario: Turning the lock off from behind the lock

- **WHEN** something tries to turn security controls off while the workspace is locked, even with the right password
- **THEN** it is refused with "Unlock the workspace first."

### Requirement: Services are hidden and silent while locked

While the workspace is locked, the app SHALL hide every service page, keep any service switched to hidden, and silence every service: no page audio, chimes or notifications, except the video that keeps playing through the lock. Keyboard shortcuts of the app (service switching, find, zoom) MUST do nothing behind the lock screen. A call already open in its own window SHALL keep its audio. Unlocking SHALL show the active service again and restore each service's own Sound setting.

#### Scenario: Locking with a service on screen

- **WHEN** the workspace locks while a service is shown
- **THEN** the service page is hidden behind the lock screen and makes no sound

#### Scenario: Unlocking

- **WHEN** the user unlocks
- **THEN** the active service is shown again and services whose Sound switch is on can play sound again

### Requirement: Floating video player closes on lock

When the workspace locks, the app SHALL close any floating YouTube player and put its video back in its page, where it keeps playing, and MUST NOT open a floating player while locked.

#### Scenario: Locking while a video floats

- **WHEN** the workspace locks while a YouTube video is in the floating player
- **THEN** the floating player closes and nothing is shown above the lock screen

### Requirement: DevTools closed on lock

When the workspace locks, the app SHALL close any open DevTools and MUST NOT open DevTools until it is unlocked.

#### Scenario: DevTools open when locking

- **WHEN** DevTools are open on a service and the workspace locks
- **THEN** the DevTools window closes

### Requirement: Window controls on the lock screen

The lock screen SHALL keep the window movable by its top strip and SHALL keep the window buttons usable: the app's own minimize, maximize and close buttons on Windows, and the native traffic lights on macOS.

#### Scenario: Minimizing from the lock screen on Windows

- **WHEN** the user clicks minimize on the lock screen on Windows
- **THEN** the window minimizes and stays locked

#### Scenario: Traffic lights on macOS

- **WHEN** the lock screen is shown on macOS
- **THEN** the traffic lights remain usable to close, minimize or zoom the window

### Requirement: Updates from the lock screen

The lock screen SHALL show the update status with a button to check for updates, to install an available update ("Update now"), or to download it from the release page when it can't be installed automatically ("Download"). Installing an update relaunches the app, which comes back locked.

#### Scenario: Update available while locked

- **WHEN** an update is found from the lock screen and the user presses Update now
- **THEN** the update installs, the app reopens, and it opens at the lock screen

### Requirement: Automation keeps running behind the lock

Scheduled and interval automation SHALL keep running while the workspace is locked. Call windows opened by an automated call cycle MUST stay hidden while locked, and a call answered while locked SHALL be brought forward once the workspace is unlocked.

#### Scenario: Scheduled send while locked

- **WHEN** a scheduled automation is due while the workspace is locked
- **THEN** it runs without the workspace being unlocked

#### Scenario: Answered call during the lock

- **WHEN** a call placed by an automated call cycle is answered while the workspace is locked
- **THEN** its window stays hidden until the user unlocks, and is then brought forward

### Requirement: Independent of the remote lock

The password lock SHALL be independent of the lock applied when the account is in use on another computer: entering the master password MUST NOT clear that other lock, and clearing that other lock MUST NOT clear the password lock.

#### Scenario: Both locks on

- **WHEN** both the password lock and the other-computer lock are on and the other-computer lock is cleared
- **THEN** the master password lock screen is still shown

### Requirement: Link preview closes on lock

When the workspace locks, for any reason including the remote lock, the app SHALL close any open link preview, so no previewed page is shown or usable above the lock screen. Unlocking SHALL NOT reopen it.

#### Scenario: Locking while a link preview is open

- **WHEN** the workspace locks while a **View Link** preview is open
- **THEN** the preview closes and nothing is shown above the lock screen

#### Scenario: Unlocking after a preview was closed by the lock

- **WHEN** the user unlocks after the lock closed a preview
- **THEN** the preview stays closed

### Requirement: Floating video plays on through the lock

A YouTube service whose video was in the floating player when the workspace locked SHALL keep its page audio while the lock lasts, unless its own Sound switch is off. Its notifications SHALL NOT be shown, and every other service SHALL stay silent.

#### Scenario: Locking while a video floats

- **WHEN** the workspace locks while a YouTube video plays in the floating player and the YouTube service's Sound switch is on
- **THEN** the video can still be heard while locked, and every other service is silent

#### Scenario: YouTube Sound switch off

- **WHEN** the workspace locks while a video floats and the YouTube service's Sound switch is off
- **THEN** the video is not heard

#### Scenario: YouTube video that isn't floating

- **WHEN** the workspace locks while a YouTube video plays in the YouTube service shown on screen
- **THEN** the YouTube service is silenced like every other service

### Requirement: No notifications while locked

While the workspace is locked, by the master password or because the account is in use on another computer, the app SHALL NOT show any service's desktop notifications (Windows toasts and macOS Notification Center alike), whatever the service's Notifications switch says. Notifications raised while locked SHALL be dropped, not shown later. Unread counts SHALL keep updating.

#### Scenario: Message arrives while locked

- **WHEN** a service with Notifications on receives a message while the workspace is locked
- **THEN** no desktop notification appears and the service's unread count still goes up

#### Scenario: Account in use on another computer

- **WHEN** this computer is locked because the account is in use on another one
- **THEN** no service shows desktop notifications here

### Requirement: Notifications resume on unlock

Unlocking SHALL let services whose Notifications switch is on show notifications again without reloading. To allow that, the notification permission such a service's page sees SHALL stay granted while the workspace is locked.

#### Scenario: Message arrives after unlocking

- **WHEN** the user unlocks and a service with Notifications on then receives a message
- **THEN** its desktop notification appears without the page having been reloaded, and the ones missed while locked are not shown

#### Scenario: Service loads behind the lock screen

- **WHEN** the app starts locked and a service with Notifications on loads
- **THEN** the page still sees notifications as allowed, so it doesn't ask the user to turn them on
