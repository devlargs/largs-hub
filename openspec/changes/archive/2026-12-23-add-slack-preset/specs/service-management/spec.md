# Spec Delta

## MODIFIED Requirements

### Requirement: Preset grid

The add-service dialog SHALL offer the presets Gmail, Google Chat, Google Messages, Letterboxd, LinkedIn, Messenger, Notion, Reddit, Slack, Todo, WhatsApp and YouTube, sorted alphabetically ignoring case and accents, followed by a Custom tile. A search box SHALL filter presets by name ignoring case, and when a non-empty search matches nothing the dialog SHALL suggest Custom.

#### Scenario: Filtering presets

- **WHEN** the user types "goo" into the search box
- **THEN** only Google Chat and Google Messages remain, followed by the Custom tile

#### Scenario: Nothing matches

- **WHEN** the search text matches no preset
- **THEN** the dialog says no preset matches and suggests Custom to add it by address

#### Scenario: Slack preset

- **WHEN** the user opens the add-service dialog
- **THEN** a Slack tile with the Slack icon sits between Reddit and Todo
- **AND** confirming it adds a service named "Slack" at https://app.slack.com
