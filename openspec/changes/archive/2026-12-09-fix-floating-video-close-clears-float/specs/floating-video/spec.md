## MODIFIED Requirements

### Requirement: Closing the floating player

When the user closes the floating player with its close button, the video SHALL be paused and the app SHALL stay on the service the user is using. Closing the player SHALL end the float: the YouTube service SHALL go back to being throttled in the background and SHALL be hibernated when idle like any other service.

#### Scenario: Close button

- **WHEN** the user clicks the floating player's close button
- **THEN** the player closes, the video pauses and the app does not switch to YouTube

#### Scenario: Hibernation after closing the player

- **WHEN** the user closes the floating player and stays on other services past the hibernation idle time
- **THEN** the YouTube service is hibernated like any other idle service
