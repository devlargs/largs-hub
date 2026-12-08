# service-hibernation Specification

## Purpose

Frees memory by unloading services the user has not looked at for a chosen time, while keeping them signed in and never interrupting work they left running in the background.

## Requirements

### Requirement: Hibernation setting

Settings → General SHALL offer "Hibernate inactive services" with the choices Never, After 15 min, After 30 min, After 1 hour, After 2 hours, After 4 hours, After 8 hours and After 24 hours, defaulting to Never. Never SHALL keep every loaded service loaded. A change SHALL take effect without restarting the app.

#### Scenario: Default

- **WHEN** the user has never changed the setting
- **THEN** it reads Never and no service is ever unloaded for being idle

#### Scenario: Turning it on

- **WHEN** the user picks "After 30 min"
- **THEN** services idle for 30 minutes start being unloaded without a restart

### Requirement: Idle services are unloaded

With hibernation on, the app SHALL check loaded services about once a minute and unload each one whose idle time has reached the chosen threshold. A service's idle time SHALL be measured from when it stopped being the service on screen, or, for a service loaded in the background and never shown, from when it was loaded. Hidden services SHALL be unloaded like any other.

#### Scenario: Idle background service

- **WHEN** hibernation is set to 15 minutes and the user switched away from Gmail 15 minutes ago
- **THEN** within about a minute Gmail's page is unloaded

#### Scenario: Background-loaded service never opened

- **WHEN** a service was loaded in the background at launch and the user never opens it
- **THEN** it is unloaded once the threshold has passed since it loaded

### Requirement: The service on screen is never unloaded

The app SHALL never unload the service currently on screen, however long it has been open. While the welcome screen or an app page is showing, no service SHALL count as on screen.

#### Scenario: Long-open service

- **WHEN** the user has kept Slack on screen for longer than the threshold
- **THEN** Slack is not unloaded

### Requirement: Busy services are spared

The app SHALL NOT unload a service while its page is playing audio, while it has an in-app call window open, while it has scheduled or running automation, while it has a download in progress, or while its video is in the floating YouTube player (muted or not). Once the work ends, a service that has already been idle past the threshold SHALL become eligible at the next check without waiting a further full interval.

#### Scenario: Music playing

- **WHEN** a background service has been idle past the threshold but is playing audio
- **THEN** it stays loaded

#### Scenario: Call in progress

- **WHEN** a background Messenger service has been idle past the threshold while the user is talking in its call window
- **THEN** it stays loaded and the call window stays open

#### Scenario: Automation running

- **WHEN** a background Messenger service with scheduled automation has been idle past the threshold
- **THEN** it stays loaded and its automation keeps running

#### Scenario: Work finished

- **WHEN** a download in an idle-past-threshold service finishes
- **THEN** the service is unloaded at the next check

### Requirement: Unloaded services come back intact

An unloaded service SHALL stay in the sidebar, enabled and with its settings, and SHALL reload the next time the user opens it, still signed in and at its saved zoom level. Its unread badge SHALL keep showing the last known count until it is opened again.

#### Scenario: Reopening an unloaded service

- **WHEN** the user clicks a service that was unloaded
- **THEN** its page loads again, signed in, after a short wait

#### Scenario: Badge kept

- **WHEN** a service with 3 unread messages is unloaded
- **THEN** its sidebar tile still shows 3 until it is opened
