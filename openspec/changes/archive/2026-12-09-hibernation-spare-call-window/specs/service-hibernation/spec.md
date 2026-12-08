## MODIFIED Requirements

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
