## MODIFIED Requirements

### Requirement: Locking closes the floating player

When the workspace locks, the app SHALL close every floating player, and while the workspace is locked no video SHALL be floated. A video whose player closed this way SHALL keep playing in the hidden YouTube page and SHALL stay audible until the user pauses it, unless the YouTube service's Sound switch is off.

#### Scenario: Auto-lock during playback

- **WHEN** a video is floating and the workspace locks
- **THEN** the floating player closes so the video is not shown over the lock screen, and the video's sound carries on

#### Scenario: Unlocking after a floating video locked

- **WHEN** the workspace unlocks after locking with a floating video
- **THEN** the video is still playing in the YouTube page and no floating player reopens until the user leaves YouTube again
