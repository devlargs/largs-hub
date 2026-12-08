# Spec Delta

## MODIFIED Requirements

### Requirement: Title-based unread counts

The app SHALL read a service's unread count from a number in parentheses at the start of its page title (for example "(3) Inbox"), for every service, and this title count SHALL take precedence over any service-specific page scraping. A number in parentheses anywhere else in the title SHALL be ignored, except where a service-specific title format is defined (Gmail's "Inbox (3) - …"). A page whose title has no such count, and that no service-specific rule covers, SHALL count as 0.

#### Scenario: Title carries a count

- **WHEN** a service page's title is "(4) Slack | general"
- **THEN** the service's unread count becomes 4

#### Scenario: Title has no count

- **WHEN** a service page without a service-specific rule has the title "Notion"
- **THEN** the service's unread count is 0

#### Scenario: Bracketed number that is not a count

- **WHEN** a service page without a service-specific rule has the title "Song (2019) - YouTube"
- **THEN** the service's unread count is 0

#### Scenario: Gmail title format

- **WHEN** a Gmail page's title is "Inbox (3) - name@gmail.com - Gmail" and the server feed gives no count
- **THEN** the service's unread count is 3

#### Scenario: Title change is read promptly

- **WHEN** a service page changes its title
- **THEN** the app reads the count at once and again about 1.5 seconds later
