# Spec Delta

## MODIFIED Requirements

### Requirement: Scheduled message

The app SHALL send a scheduled message once, at the next occurrence of the chosen local time of day (24-hour HH:MM), which is tomorrow when that time today has already passed or is exactly now, and SHALL remove the task from the list only after the message was sent. Hours above 23 or minutes above 59 SHALL be refused with "Invalid time". When the message can't be sent at its time, the task SHALL stay in the list showing why ("Chat input not found — open a conversation", "Send button not found", "Could not run in the page", or "Waiting for the service to load" while a missing service page is loaded in the background) and SHALL be tried again every 15 seconds. Retrying SHALL stop one hour after the scheduled time, leaving the task listed as "Not sent — couldn't be sent within an hour of its time" until the user stops it. A scheduled message whose service is removed or disabled SHALL be stopped.

#### Scenario: Time later today

- **WHEN** at 09:00 the user schedules a message for 21:00
- **THEN** the task appears in the list with a countdown and the message is sent at 21:00 today
- **AND** the task then disappears from the list

#### Scenario: Time already passed

- **WHEN** at 22:00 the user schedules a message for 21:00
- **THEN** the message is sent at 21:00 tomorrow

#### Scenario: Message field cleared after scheduling

- **WHEN** a scheduled or interval task starts successfully
- **THEN** the message field is cleared and no success text is shown

#### Scenario: No conversation open at the scheduled time

- **WHEN** a message is scheduled for 21:00 and at 21:00 the service shows no message box
- **THEN** the task stays in the list showing "Chat input not found — open a conversation"
- **AND** the message is sent within 15 seconds of the user opening a conversation, and the task then disappears

#### Scenario: Service page not loaded at the scheduled time

- **WHEN** a message is scheduled for 21:00 and at 21:00 the service has no page loaded
- **THEN** the page is loaded in the background and the task shows "Waiting for the service to load"
- **AND** the message is sent once the page is ready

#### Scenario: Still unsendable an hour later

- **WHEN** a message scheduled for 21:00 still can't be sent at 22:00
- **THEN** it stops being retried and stays in the list as "Not sent — couldn't be sent within an hour of its time"
