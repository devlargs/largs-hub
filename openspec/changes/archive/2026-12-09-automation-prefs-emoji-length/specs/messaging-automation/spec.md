## MODIFIED Requirements

### Requirement: Remembered panel settings per account

The app SHALL remember, separately for each service and across restarts, the panel's last tab, time, minimum and maximum seconds, emoji (up to 100 characters, the same limit an emoji burst accepts), max repeat, wait-to-ring seconds, chosen list and auto-stop minutes, saving shortly after each change and when the panel closes, and SHALL reopen the panel with them. The message text SHALL never be remembered, and a remembered list that was deleted SHALL leave no list chosen.

#### Scenario: Reopening the panel

- **WHEN** the user sets the Interval tab to 10–20 seconds, closes the panel and later reopens it on the same service
- **THEN** the panel opens on the Interval tab with 10 and 20 seconds, and an empty message field

#### Scenario: Long emoji is remembered

- **WHEN** the user enters an emoji of 33 to 100 characters (for example three family emojis) on the Emoji tab, closes the panel and reopens it on the same service
- **THEN** the emoji field shows that emoji, not ❤️

#### Scenario: No remembered settings

- **WHEN** the panel opens on a service with no remembered settings
- **THEN** it shows "Send now", time 00:00, 30–120 seconds, ❤️, max repeat 5, ring 30 seconds and auto-stop 30 minutes

#### Scenario: Different accounts

- **WHEN** the user opens the panel on a second Messenger service
- **THEN** it shows that service's own remembered settings, not the first one's

#### Scenario: Typing before settings load

- **WHEN** the user edits the form before the remembered settings have loaded
- **THEN** the edits are kept and saved instead of being overwritten
