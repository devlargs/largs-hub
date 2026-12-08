# developer-mode Specification

## Purpose

Lets the user inspect any page in the app with DevTools when they turn on debug mode, while keeping DevTools and reloading out of reach otherwise and never letting them get past the workspace lock.

## Requirements

### Requirement: Debug mode setting

Settings → Developer SHALL offer a "Debug mode" switch, off by default. In an installed build, DevTools MUST be openable only while debug mode is on.

#### Scenario: Default

- **WHEN** a user opens a fresh install
- **THEN** Debug mode is off and pressing F12 does nothing

#### Scenario: Turning it on

- **WHEN** the user turns Debug mode on
- **THEN** the DevTools shortcut and Inspect Element become available

### Requirement: DevTools shortcut

With debug mode on, F12 on every platform, Ctrl+Shift+I on Windows, or Cmd+Option+I on macOS SHALL toggle DevTools, in their own window, for whatever has focus: the service on screen or the Largs Hub interface itself. Pressing the shortcut again SHALL close them. The settings description SHALL name the shortcut for the platform the app is running on.

#### Scenario: Inspecting a service

- **WHEN** debug mode is on, a service has focus and the user presses F12
- **THEN** a separate DevTools window opens for that service's page

#### Scenario: Inspecting the app itself

- **WHEN** debug mode is on, the app's interface has focus and the user presses Ctrl+Shift+I on Windows or Cmd+Option+I on macOS
- **THEN** DevTools open for the Largs Hub interface

#### Scenario: Closing with the shortcut

- **WHEN** DevTools are open for the focused page and the user presses the shortcut again
- **THEN** they close

#### Scenario: Wrong chord for the platform

- **WHEN** the user presses Ctrl+Shift+I on macOS
- **THEN** it doesn't open DevTools

### Requirement: Inspect Element

With debug mode on, the right-click menu on a service's page SHALL end with "Inspect Element", which opens DevTools for that page focused on the element that was right-clicked. With debug mode off the item MUST NOT appear.

#### Scenario: Inspecting an element

- **WHEN** debug mode is on and the user right-clicks an element in a service and chooses Inspect Element
- **THEN** DevTools open with that element selected

### Requirement: Refused while locked

While the workspace is locked, DevTools MUST NOT open by any route, even with debug mode on, and Inspect Element MUST NOT be offered.

#### Scenario: Shortcut behind the lock screen

- **WHEN** the workspace is locked and the user presses F12
- **THEN** no DevTools open

### Requirement: Closed on lock or when turned off

When the workspace locks, or when debug mode is turned off, the app SHALL close every DevTools window that is open.

#### Scenario: Locking with DevTools open

- **WHEN** DevTools are open and the workspace locks
- **THEN** they close, and can't be opened again until the workspace is unlocked

#### Scenario: Turning debug mode off

- **WHEN** the user turns Debug mode off while DevTools are open
- **THEN** they close

### Requirement: No DevTools or reload menu in installed builds

An installed build MUST NOT have any menu item or keyboard accelerator that opens DevTools or reloads the app's interface outside debug mode. On Windows the installed app SHALL have no application menu at all. On macOS it SHALL keep the standard App, File, Edit, View (full screen only) and Window menus, so copy, paste, undo, quit, close, minimize and full screen keep working, with no DevTools or Reload items.

#### Scenario: Ctrl+R on Windows

- **WHEN** the user presses Ctrl+R or Ctrl+Shift+I in the installed app on Windows with debug mode off
- **THEN** nothing reloads and no DevTools open

#### Scenario: macOS menu bar

- **WHEN** the user opens the View menu of the installed app on macOS
- **THEN** it offers full screen only, with no Reload or Toggle Developer Tools item
