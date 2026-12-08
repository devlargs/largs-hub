## MODIFIED Requirements

### Requirement: Automation panel availability

The app SHALL offer the automation panel only for services whose address is Messenger (messenger.com or one of its subdomains) or WhatsApp (whatsapp.com or one of its subdomains), through an Automation button in the title bar that toggles the panel, and SHALL close the panel when the user switches to a service that has no automation.

#### Scenario: Automation button on a Messenger service

- **WHEN** the active service is a Messenger or WhatsApp service
- **THEN** the title bar shows an Automation button
- **AND** clicking it opens the panel titled "Messenger automation" or "WhatsApp automation", and clicking it again closes it

#### Scenario: Switching to another kind of service

- **WHEN** the panel is open and the user switches to a service that is neither Messenger nor WhatsApp
- **THEN** the panel closes and the Automation button is no longer shown

#### Scenario: Activity indicator

- **WHEN** the active service has at least one scheduled or running task
- **THEN** the Automation button shows a small accent dot

#### Scenario: Lookalike Messenger host

- **WHEN** the active service's host contains "messenger" but is not messenger.com or a subdomain of it (for example `notmessenger.example.com` or `messenger.example.org`)
- **THEN** no Automation button is shown and the app refuses to start automation tasks for that service
