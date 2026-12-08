# Spec Delta

## MODIFIED Requirements

### Requirement: Edit a service

"Edit service" in the service's context menu SHALL open the dialog titled "Edit service" with its icon, name and address; Save SHALL be enabled only when name and URL are non-blank. Saving SHALL change only the name, address and icon. A changed address SHALL discard the loaded page so the service reloads at the new address; the service on screen SHALL reload there and stay on screen. A retired internal service's address SHALL never change.

#### Scenario: Renaming

- **WHEN** the user changes a service's name and clicks Save
- **THEN** the sidebar tooltip shows the new name and the service's switches are unchanged

#### Scenario: Changing a background service's address

- **WHEN** the user changes the URL of a service that is not on screen and saves
- **THEN** the next time the service is opened it loads the new address

#### Scenario: Changing the on-screen service's address

- **WHEN** the user changes the URL of the service that is on screen and saves
- **THEN** the service reloads at the new address and stays on screen, without having to be selected again
