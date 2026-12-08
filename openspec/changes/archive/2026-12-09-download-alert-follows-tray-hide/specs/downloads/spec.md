# Spec Delta

## MODIFIED Requirements

### Requirement: Alert follows the main window

The app SHALL keep the download alert against the main window's bottom-right corner as the window moves or resizes, SHALL hide it while the main window is minimized or hidden to the tray (close to tray, minimize to tray, or the tray menu's "Hide window") and show it again when the window is restored or shown, and SHALL close it when the main window closes.

#### Scenario: Window minimized

- **WHEN** the main window is minimized while an alert is showing, or a download finishes while it is minimized
- **THEN** the alert is not shown until the window is restored

#### Scenario: Window hidden to the tray

- **WHEN** the main window is closed to the tray or hidden from the tray menu while an alert is showing, or a download finishes while it is hidden
- **THEN** the alert is not shown until the window is shown again

#### Scenario: Window shown from the tray

- **WHEN** the main window is shown again from the tray while an alert is still open
- **THEN** the alert reappears against the window's bottom-right corner

#### Scenario: Window moved

- **WHEN** the user drags the main window
- **THEN** the alert moves with the window's bottom-right corner
