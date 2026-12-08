## MODIFIED Requirements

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
