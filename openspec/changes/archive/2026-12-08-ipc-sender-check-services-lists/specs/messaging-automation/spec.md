## ADDED Requirements

### Requirement: Only the app can change saved message lists

The app SHALL add, edit or remove saved message lists only on a request from its own page. A request from any other page SHALL fail and leave the stored lists unchanged.

#### Scenario: Change from another page

- **WHEN** a page other than the app asks to add, edit or remove a saved message list
- **THEN** the request fails and the stored lists are unchanged

#### Scenario: Change from the app

- **WHEN** the app's own page adds, edits or removes a saved message list
- **THEN** the change is saved and the updated lists are returned
