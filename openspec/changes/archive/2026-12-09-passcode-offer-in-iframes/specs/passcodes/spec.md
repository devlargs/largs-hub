## MODIFIED Requirements

### Requirement: Offer under sign-in fields

When the user clicks into a password field, or a username-like field next to a password field, the app SHALL open a menu right under it listing the passcodes saved for that service or another service on the same website, its own first, then by name. A password field offers "Fill passcode: <name>"; a username field offers "Fill username: <name>" for entries with a username. Passcodes for "All services" MUST NOT be offered this way.

#### Scenario: Clicking a password field

- **WHEN** the user clicks into the password field of a sign-in page in a service that has passcodes saved for it
- **THEN** a menu opens under the field listing those passcodes

#### Scenario: Sign-in form inside an embedded frame

- **WHEN** the user clicks into the password or username field of a sign-in form that sits inside an embedded frame, including one from another website or nested inside another frame
- **THEN** the same menu opens right under that field

#### Scenario: Renamed copy of the same site

- **WHEN** a passcode is saved for one service and the user signs in on another service pointing at the same website
- **THEN** the passcode is offered there too, after that service's own

#### Scenario: Search box

- **WHEN** the user clicks into a text field on a page with no password field
- **THEN** no menu opens
