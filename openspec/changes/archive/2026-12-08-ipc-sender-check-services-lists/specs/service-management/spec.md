## ADDED Requirements

### Requirement: Only the app can change the service list

The app SHALL change the stored service list (adding, editing, removing, reordering, unhiding, and toggling mute, enabled or notifications) only on a request from its own page. A request from any other page SHALL leave the stored list unchanged and get the current list back.

#### Scenario: Reorder from another page

- **WHEN** a page other than the app asks to reorder the services
- **THEN** the stored order is unchanged and the current list is returned

#### Scenario: Toggle from another page

- **WHEN** a page other than the app asks to toggle a service's mute, enabled or notifications setting
- **THEN** the service's stored setting is unchanged and the current list is returned

#### Scenario: Request from the app

- **WHEN** the app's own page asks to reorder services or toggle a setting
- **THEN** the change is saved and the updated list is returned
