# Spec Delta

## ADDED Requirements

### Requirement: Link preview closes on lock

When the workspace locks, for any reason including the remote lock, the app SHALL close any open link preview, so no previewed page is shown or usable above the lock screen. Unlocking SHALL NOT reopen it.

#### Scenario: Locking while a link preview is open

- **WHEN** the workspace locks while a **View Link** preview is open
- **THEN** the preview closes and nothing is shown above the lock screen

#### Scenario: Unlocking after a preview was closed by the lock

- **WHEN** the user unlocks after the lock closed a preview
- **THEN** the preview stays closed
