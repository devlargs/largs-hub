## ADDED Requirements

### Requirement: Blur survives page loads

While the app window is unfocused, a service shown blurred because its Blur when inactive switch is on SHALL stay blurred when its page reloads or navigates, including a reload the app starts itself (such as retrying a page that failed to load), until the window gets focus back.

#### Scenario: Page reloads while unfocused

- **WHEN** the active service is blurred because the window is unfocused and its page reloads or navigates
- **THEN** the new page is blurred too, until the window gets focus back

#### Scenario: Page loads while focused

- **WHEN** the window has focus and the active service's page reloads
- **THEN** the new page is not blurred
