## ADDED Requirements

### Requirement: One running copy

The app SHALL run as a single copy per user on Windows and macOS. Launching it while it is already running MUST NOT start a second copy; the new launch SHALL exit, and the running copy SHALL bring its window to the front: restored if minimized, shown if hidden to the tray or menu bar, and focused. If the running copy has no window (macOS after closing it), it SHALL open one.

#### Scenario: Launching again while open

- **WHEN** Largs Hub is running and the user starts it again from the Start menu, a shortcut or the Dock
- **THEN** no second window or tray icon appears, and the existing window comes to the front with focus

#### Scenario: Launching again while hidden to the tray

- **WHEN** the window is hidden to the tray or menu bar, or minimized, and the user starts the app again
- **THEN** the same window is shown, restored and focused, with its services still running

#### Scenario: Launching again with no window on macOS

- **WHEN** the user has closed the window on macOS (the app keeps running) and starts the app again, for example with `open -n`
- **THEN** the running copy opens a new window and no second copy starts
