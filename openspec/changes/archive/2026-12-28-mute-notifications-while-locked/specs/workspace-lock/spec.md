## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Services are hidden and silent while locked

While the workspace is locked, the app SHALL hide every service page, keep any service switched to hidden, and silence every service: no page audio, chimes or notifications, except the video that keeps playing through the lock. Keyboard shortcuts of the app (service switching, find, zoom) MUST do nothing behind the lock screen. A call already open in its own window SHALL keep its audio. Unlocking SHALL show the active service again and restore each service's own Sound setting.

#### Scenario: Locking with a service on screen

- **WHEN** the workspace locks while a service is shown
- **THEN** the service page is hidden behind the lock screen and makes no sound

#### Scenario: Unlocking

- **WHEN** the user unlocks
- **THEN** the active service is shown again and services whose Sound switch is on can play sound again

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
