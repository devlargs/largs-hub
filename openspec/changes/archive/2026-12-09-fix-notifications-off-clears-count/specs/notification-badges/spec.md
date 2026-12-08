## MODIFIED Requirements

### Requirement: Which services are counted

The app SHALL count a service only while it is enabled, its Notifications switch is on, and it is not hidden. A service that is disabled, removed or hidden, or whose Notifications switch is turned off, SHALL have its count dropped immediately from the sidebar, the tray and the taskbar/Dock total, whether or not its view is loaded. A service whose Notifications switch is off SHALL report 0 from its next readings.

#### Scenario: Disabling a service

- **WHEN** the user disables a service showing 4 unread
- **THEN** its badge disappears and the taskbar/Dock and tray totals drop by 4

#### Scenario: Hiding a service

- **WHEN** the user hides a service showing 4 unread
- **THEN** the taskbar/Dock and tray totals drop by 4 while the service keeps running

#### Scenario: Notifications switched off

- **WHEN** the user turns a service's Notifications switch off while it shows 4 unread
- **THEN** the sidebar stops showing its badge and the taskbar/Dock and tray totals drop by 4 immediately

#### Scenario: Notifications switched off on a hibernated service

- **WHEN** a hibernated service still counted with 4 unread has its Notifications switch turned off
- **THEN** the taskbar/Dock and tray totals drop by 4 without the service being reopened
