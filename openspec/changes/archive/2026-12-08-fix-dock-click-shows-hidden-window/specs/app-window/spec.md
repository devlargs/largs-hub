## MODIFIED Requirements

### Requirement: Reopening from the Dock

The app SHALL, on macOS only, open a new window when the Dock icon is clicked while the app has no windows, and SHALL show, restore and focus the existing window when the Dock icon is clicked while that window is hidden (for example to the menu bar by "Close to tray" or "Minimize to tray") or minimized.

#### Scenario: Dock click after closing

- **WHEN** the user closes the window on macOS and then clicks the Dock icon
- **THEN** a new window opens with the services

#### Scenario: Dock click after hiding to the menu bar

- **WHEN** "Close to tray" or "Minimize to tray" is on, the user closes or minimizes the window on macOS so it hides to the menu bar, and then clicks the Dock icon
- **THEN** the same window comes back and has focus, with its services still running
