## ADDED Requirements

### Requirement: Spell-check in service pages

Text typed into a service page SHALL be spell-checked, with misspelled words underlined. On Windows the app SHALL check against English (US) only. On macOS the app SHALL use the system spellchecker and its languages, and MUST NOT choose a dictionary itself. A Messenger call window SHALL be spell-checked too.

#### Scenario: Misspelling on Windows

- **WHEN** the user types a misspelled English word into a text field in a service on Windows
- **THEN** the word is underlined, and right-clicking it offers the spelling suggestions

#### Scenario: Another language on Windows

- **WHEN** the user types correctly spelled words in a language other than English on Windows
- **THEN** they are checked against English (US) and may be underlined

#### Scenario: macOS system languages

- **WHEN** the user types into a service on macOS
- **THEN** spelling is checked with the languages set up in macOS
