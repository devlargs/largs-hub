# Spec Delta

## ADDED Requirements

### Requirement: Slack unread count from the page

For a service on slack.com (or a subdomain) whose title has no leading "(N)", the app SHALL sum the badges on the channel, direct message and Threads rows of Slack's sidebar, or use the DMs rail badge when that is higher. When no channel or direct message row is on the page, it SHALL use the highest of the Home, DMs and Activity rail badges. Unread channels without a badge, the drafts count and the "N new items" in Slack's title SHALL NOT count.

#### Scenario: Direct message while another conversation is open

- **WHEN** a Slack service has one conversation open and another direct message row shows a badge of 2
- **THEN** the service's count is 2

#### Scenario: Several unread rows

- **WHEN** a channel row shows a badge of 1, a direct message row shows 2 and the Threads row shows 3
- **THEN** the service's count is 6

#### Scenario: Channel list not on the page

- **WHEN** Slack shows no channel or direct message rows and its rail shows 1 on DMs and 3 on Activity
- **THEN** the service's count is 3

#### Scenario: Unread direct messages scrolled out of the list

- **WHEN** no rendered sidebar row has a badge and the DMs rail button shows 2
- **THEN** the service's count is 2

#### Scenario: Activity alone does not hold the badge

- **WHEN** the sidebar rows are on the page without badges and only the Activity rail button shows 1
- **THEN** the service's count is 0

#### Scenario: Capped badge

- **WHEN** Slack caps a row's badge at "9+"
- **THEN** that row counts as 9

#### Scenario: Title counts only the open conversation

- **WHEN** the title is "Ella (DM) - Team - 2 new items - Slack" and neither the sidebar rows nor the rail show a badge
- **THEN** the service's count is 0

#### Scenario: Nothing unread

- **WHEN** neither the sidebar rows nor the rail show a badge
- **THEN** the service's count is 0
