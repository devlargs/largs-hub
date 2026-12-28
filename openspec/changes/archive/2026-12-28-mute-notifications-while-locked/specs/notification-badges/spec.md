## MODIFIED Requirements

### Requirement: Sound switch and lock silence a service

While a service's Sound switch is off, the app SHALL mute the service page's own audio and SHALL make every native notification it shows silent (no operating-system notification sound), without reloading the page. While the workspace is locked, the app SHALL mute the service page's own audio and show none of its notifications. Turning Sound back on, or unlocking, SHALL restore both. Call windows already open SHALL keep their audio.

#### Scenario: Sound off

- **WHEN** a service with Sound off shows a notification
- **THEN** the notification appears without a sound and the page's own chimes are muted

#### Scenario: Workspace locks

- **WHEN** the workspace locks
- **THEN** every service is muted and shows no notifications until the workspace is unlocked

#### Scenario: Sound toggled without reload

- **WHEN** the user turns a service's Sound switch back on
- **THEN** its next notification plays a sound and the page was not reloaded
