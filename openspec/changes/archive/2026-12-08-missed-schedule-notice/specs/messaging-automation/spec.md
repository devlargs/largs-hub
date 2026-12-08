# Spec Delta

## MODIFIED Requirements

### Requirement: Restoring tasks after a restart

The app SHALL store tasks and armed auto-stops as they change and restore them when it starts again. Repeating tasks SHALL restart with a fresh random delay. A scheduled message still ahead SHALL be re-armed for its time, one missed by up to 1 hour SHALL be sent straight away, and one missed by more SHALL NOT be sent but SHALL stay in the service's task list, without a countdown, labelled "Missed while the app was closed — not sent" until the user dismisses it, including across further restarts. A scheduled message already given up on as "Not sent" SHALL keep that label after a restart. Such a listed but never-firing scheduled message SHALL NOT count as running automation (it does not keep the service from hibernating or ask for confirmation before disabling it). Tasks of removed services SHALL be discarded, and an auto-stop that ran out while the app was closed SHALL NOT be restored.

#### Scenario: Repeating task restored

- **WHEN** an interval task was running when the app quit
- **THEN** on the next launch it runs again, starting with a new random delay

#### Scenario: Scheduled message still ahead

- **WHEN** a message scheduled for 21:00 was stored and the app restarts at 18:00
- **THEN** it is re-armed and sent at 21:00

#### Scenario: Recently missed

- **WHEN** a message scheduled for 21:00 was stored and the app restarts at 21:40
- **THEN** it is sent straight away

#### Scenario: Long missed

- **WHEN** a message scheduled for 09:00 was stored and the app restarts at 16:00
- **THEN** it is not sent
- **AND** opening that service's automation panel at any time afterwards shows it in the task list as "Missed while the app was closed — not sent", with no countdown and a Dismiss button

#### Scenario: Dismissing a missed message

- **WHEN** the user clicks Dismiss on a missed scheduled message
- **THEN** it is removed from the list and is not shown again after a restart

#### Scenario: Missed message doesn't keep the service awake

- **WHEN** a service's only task is a missed scheduled message
- **THEN** the service can hibernate and can be disabled without the automation confirmation

#### Scenario: Expired auto-stop

- **WHEN** an auto-stop's time ran out while the app was closed
- **THEN** it is not restored and does not clear the restored tasks
