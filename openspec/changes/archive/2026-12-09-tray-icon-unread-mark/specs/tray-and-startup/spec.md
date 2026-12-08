## MODIFIED Requirements

### Requirement: Unread total on the tray icon

The tray icon SHALL always show the Largs Hub icon as a 16x16 image with a 32x32 high-density version; unread messages MUST NOT replace it. When the total unread count is above zero, Windows SHALL add a red dot in the icon's corner and macOS SHALL show the total as text beside it. On macOS the icon SHALL be a template image. The tooltip SHALL read "Largs Hub" or "Largs Hub — <n> unread".

#### Scenario: Unread messages

- **WHEN** on Windows the services have 5 unread messages in total
- **THEN** the tray shows the Largs Hub icon with a red dot in its corner and the tooltip reads "Largs Hub — 5 unread"

#### Scenario: Unread messages on macOS

- **WHEN** on macOS the services have 5 unread messages in total
- **THEN** the menu bar shows the Largs Hub template icon with "5" next to it, or "99+" above 99 unread

#### Scenario: No unread messages

- **WHEN** the unread total drops to zero
- **THEN** the tray shows the plain Largs Hub icon, with no dot and no count beside it

#### Scenario: Menu-bar appearance on macOS

- **WHEN** on macOS the menu bar switches between light and dark
- **THEN** the Largs Hub menu-bar icon is redrawn in the menu bar's own colour
