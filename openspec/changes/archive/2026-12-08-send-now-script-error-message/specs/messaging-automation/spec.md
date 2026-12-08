# Spec Delta

## MODIFIED Requirements

### Requirement: Sending a message

The app SHALL send a message by typing it into the compose box of the conversation currently open in the service and clicking the page's send button, replacing anything already typed in the compose box, waiting up to about 2 seconds for each of those controls to appear. Messages SHALL be 1 to 5000 characters. When "Send now" fails because the page could not run the send (for example while it reloads or navigates), the panel SHALL show "Could not run in the page", and SHALL show "Service is not loaded" only when the service's page is gone.

#### Scenario: Send now succeeds

- **WHEN** the user enters a message on the "Send now" tab and clicks Send with a conversation open
- **THEN** the message is sent into that conversation, the panel shows "Sent!" and the message field is cleared
- **AND** no entry is added to the running tasks list

#### Scenario: No conversation open

- **WHEN** the user clicks Send and the page has no compose box
- **THEN** the panel shows "Chat input not found — open a conversation first"

#### Scenario: Send button missing

- **WHEN** the compose box is found but no send button appears
- **THEN** the panel shows "Send button not found"

#### Scenario: Page can't run the send

- **WHEN** the user clicks Send while the service's page is loaded but can't run the send (it is reloading or navigating, or the send throws)
- **THEN** the panel shows "Could not run in the page", not "Service is not loaded"

#### Scenario: Message too long

- **WHEN** the user starts a task whose message is longer than 5000 characters
- **THEN** the task is refused with "Message is required"
