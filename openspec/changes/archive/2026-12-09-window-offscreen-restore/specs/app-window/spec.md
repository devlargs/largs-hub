# Spec Delta

## ADDED Requirements

### Requirement: Window reopens on a connected display

The app SHALL, at launch, check the remembered position against the displays connected now. If the window's titlebar would not be reachable on any of them, the window SHALL open centred on the primary display. The restored size MUST NOT exceed the work area of the display the window opens on; a larger size SHALL be reduced to fit, with the window kept inside that work area. A window remembered as maximized SHALL maximize on that display.

#### Scenario: Monitor disconnected

- **WHEN** the window was last on a second monitor, that monitor is disconnected and the app is started
- **THEN** the window opens centred on the primary display

#### Scenario: Size from a larger screen

- **WHEN** the remembered size (saved here or synced from another computer) is larger than the work area of the display the window opens on
- **THEN** the window opens no larger than that work area and fully inside it

#### Scenario: Window still on screen

- **WHEN** the remembered position and size fit on a connected display
- **THEN** the window opens exactly there, unchanged

#### Scenario: Maximized on a disconnected monitor

- **WHEN** the window was maximized on a monitor that is no longer connected and the app is started
- **THEN** the window opens maximized on the primary display
