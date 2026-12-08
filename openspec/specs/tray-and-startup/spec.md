# tray-and-startup Specification

## Purpose

Lets Largs Hub keep running out of the way in the notification area (Windows) or the menu bar (macOS), with a menu to reach services, and start by itself when the user signs in to the computer.

## Requirements

### Requirement: Tray icon only when needed

The app SHALL show a tray icon (in the notification area on Windows, in the menu bar on macOS) only while "Close to tray" or "Minimize to tray" is on in Settings → General, and SHALL remove it when both are off. Both settings SHALL be off by default. Switching either setting SHALL take effect immediately. If the system can't create the tray icon, closing and minimizing MUST behave as if both settings were off, so the window never disappears with no way back.

#### Scenario: Turning on Close to tray

- **WHEN** the user turns on "Close to tray"
- **THEN** the tray icon appears right away

#### Scenario: Turning both off

- **WHEN** the user turns off both "Close to tray" and "Minimize to tray"
- **THEN** the tray icon disappears

### Requirement: Close to tray

The app SHALL, with "Close to tray" on and the tray icon present, hide the window instead of closing it when the user closes it, keeping services, unread counts and notifications running.

#### Scenario: Closing with Close to tray

- **WHEN** "Close to tray" is on and the user clicks the window's Close button
- **THEN** the window is hidden and the app keeps running in the tray

### Requirement: Minimize to tray

The app SHALL, with "Minimize to tray" on and the tray icon present, hide the window instead of leaving it in the taskbar (Windows) or Dock (macOS) when the user minimizes it.

#### Scenario: Minimizing with Minimize to tray

- **WHEN** "Minimize to tray" is on and the user minimizes the window
- **THEN** the window disappears from the taskbar or Dock and can be brought back from the tray icon

### Requirement: Tray icon click

The app SHALL restore, show and focus the window when the tray icon is left-clicked, un-minimizing it if needed, on Windows and on macOS alike. A left click MUST NOT only open the tray menu. The tray menu SHALL open on a right click on both platforms, and also on a Ctrl-click on macOS; on macOS it SHALL be built when it opens, so it shows the current unread counts and the right "Show window"/"Hide window" label.

#### Scenario: Click to restore

- **WHEN** the window is hidden to the tray and the user clicks the tray icon
- **THEN** the window comes back and has focus

#### Scenario: Click to restore on macOS

- **WHEN** on macOS the window is hidden to the menu bar and the user left-clicks the Largs Hub menu-bar icon, with or without unread messages
- **THEN** the window comes back and has focus, and the tray menu does not open

#### Scenario: Opening the menu

- **WHEN** the user right-clicks the tray icon, or Ctrl-clicks it on macOS
- **THEN** the tray menu opens and the window is not shown by that click

### Requirement: Tray menu

The app SHALL offer a tray menu with, in order: "Hide window" (window visible) or "Show window" (not visible); a separator and one entry per service that is neither disabled nor hidden, in sidebar order, labelled with its name and unread count when above zero (for example "Gmail (3)"), left out when there are none; then a separator and "Quit Largs Hub". Choosing a service SHALL show the window and switch to it.

#### Scenario: Jump to a service

- **WHEN** the user picks "Slack (2)" in the tray menu while the window is hidden
- **THEN** the window is shown with Slack active

#### Scenario: Disabled service

- **WHEN** a service is disabled or hidden
- **THEN** it is not listed in the tray menu

### Requirement: Quitting from the tray

The app SHALL quit completely when "Quit Largs Hub" is chosen in the tray menu, even with "Close to tray" on.

#### Scenario: Quit with Close to tray on

- **WHEN** "Close to tray" is on and the user chooses "Quit Largs Hub"
- **THEN** the app exits instead of hiding the window

### Requirement: Unread total on the tray icon

The tray icon SHALL always show the Largs Hub icon as a 16x16 image with a 32x32 high-density version; unread messages MUST NOT replace it. When the total unread count is above zero, Windows SHALL add a red dot in the icon's corner and macOS SHALL show the total as text beside it. On macOS the icon SHALL be a template image. The tooltip SHALL read "Largs Hub" or "Largs Hub — <n> unread".

#### Scenario: Unread messages

- **WHEN** on Windows the services have 5 unread messages in total
- **THEN** the tray shows the Largs Hub icon with a red dot in its corner and the tooltip reads "Largs Hub — 5 unread"

#### Scenario: Unread messages on macOS

- **WHEN** on macOS the services have 5 unread messages in total
- **THEN** the menu bar shows the Largs Hub template icon with "5" next to it, or "99+" above 99 unread

#### Scenario: No unread messages

- **WHEN** the unread total drops to zero
- **THEN** the tray shows the plain Largs Hub icon, with no dot and no count beside it

#### Scenario: Menu-bar appearance on macOS

- **WHEN** on macOS the menu bar switches between light and dark
- **THEN** the Largs Hub menu-bar icon is redrawn in the menu bar's own colour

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
