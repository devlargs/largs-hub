# app-window Specification

## Purpose

Provides Largs Hub's single frameless window: its titlebar and window buttons on Windows and macOS, remembered size and state, the Settings and Changelog pages, service-switching shortcuts, overlays drawn above services, and how the app starts, closes and reopens.

## Requirements

### Requirement: Single frameless window

The app SHALL show all services in one window without the operating system's title bar, drawing its own titlebar along the top. The window MUST NOT be resizable below 480 by 600 pixels.

#### Scenario: Shrinking the window

- **WHEN** the user drags the window edge to make it smaller than 480 by 600
- **THEN** the window stops at 480 wide and 600 tall

### Requirement: Titlebar contents

The app SHALL show in the titlebar the app icon and "Largs Hub" when no service is active, and the service's name with Go back, Go forward and Reload buttons when one is (no navigation buttons for internal app pages). On the right it SHALL show an Automation button for services that support automation (with a dot while automation runs), a Changelog button and a Settings button. Empty parts of the titlebar SHALL drag the window.

#### Scenario: Service active

- **WHEN** the user opens a web service
- **THEN** the titlebar shows Go back, Go forward, Reload and the service's name

### Requirement: Zoom indicator

The app SHALL show the active web service's zoom percentage in the titlebar when it isn't 100%, as a button that resets the zoom to 100%.

#### Scenario: Zoomed service

- **WHEN** the active service is zoomed to 125%
- **THEN** the titlebar shows "125%", and clicking it returns the service to 100%

### Requirement: Window buttons per platform

The app SHALL, on Windows, draw its own Minimize, Maximize and Close buttons at the right end of the titlebar; Maximize SHALL toggle between maximized and restored, and Close SHALL turn red on hover. On macOS the app MUST NOT draw these buttons and SHALL keep the native traffic-light buttons at the top left, leaving room for them in the titlebar. The lock screens SHALL keep the same window buttons (Windows) or room for the traffic lights (macOS) and remain draggable.

#### Scenario: Windows window buttons

- **WHEN** the app runs on Windows
- **THEN** Minimize, Maximize and Close buttons appear at the right of the titlebar

#### Scenario: macOS traffic lights

- **WHEN** the app runs on macOS
- **THEN** the native close, minimize and zoom buttons appear at the top left and no custom window buttons are drawn

#### Scenario: Window buttons while locked

- **WHEN** the workspace lock screen is shown on Windows
- **THEN** the window can still be minimized, maximized, closed and dragged

### Requirement: Remembered window size, position and state

The app SHALL remember the window's size and position when it is not maximized, and whether it is maximized, and SHALL reopen with them. A first launch SHALL open maximized, with a restored size of 1200 by 800. While maximized the restored size and position MUST NOT be overwritten, so un-maximizing returns to the last size the user chose.

#### Scenario: Reopen after resize

- **WHEN** the user resizes and moves the un-maximized window, quits and reopens the app
- **THEN** the window opens at the same size and position

#### Scenario: Reopen un-maximized

- **WHEN** the user un-maximizes the window and the app is relaunched (including after an update)
- **THEN** the window opens un-maximized

### Requirement: Settings and Changelog pages

The app SHALL open the Settings page from the titlebar's Settings button and the Changelog page from the Changelog button, in the area to the right of the sidebar, hiding the active service. The Settings page SHALL contain, in order, the Account, General, Security, Passcodes, Privacy, Downloads, Updates and Developer sections. Selecting a service or going Home SHALL leave the page.

#### Scenario: Open Settings from a service

- **WHEN** a service is on screen and the user clicks the Settings button
- **THEN** the service is hidden and the Settings page is shown

#### Scenario: Leaving Settings

- **WHEN** the user selects a service in the sidebar while Settings is open
- **THEN** that service is shown and Settings closes

### Requirement: Home and the starting screen

The app SHALL show a welcome screen when no service and no app page is active. On launch it SHALL reopen the service that was active when the app last closed, if that service still exists, and otherwise show the welcome screen. If the active service becomes hidden, the app SHALL go Home.

#### Scenario: Relaunch onto last service

- **WHEN** the user quits with Gmail active and reopens the app
- **THEN** Gmail is the active service

#### Scenario: Active service hidden

- **WHEN** the user hides the service that is on screen
- **THEN** the app shows the welcome screen

### Requirement: Number shortcuts to switch services

The app SHALL switch with Ctrl+1 to Home and Ctrl+2 to Ctrl+9 to the first eight services in sidebar order (disabled included, hidden excluded), whether focus is in the interface or a service page; on macOS Cmd+1 to Cmd+9 SHALL work too. The modifier MUST be the only one held (no Shift, Alt, or the other of Ctrl/Cmd). A number with no service SHALL do nothing, and the shortcuts MUST NOT work while the workspace is locked.

#### Scenario: Ctrl+3

- **WHEN** the user presses Ctrl+3 with at least two services in the sidebar
- **THEN** the second service in sidebar order is shown

#### Scenario: Cmd+1 on macOS

- **WHEN** the user presses Cmd+1 on macOS while a service page has focus
- **THEN** the app goes Home

#### Scenario: No service at that number

- **WHEN** the user presses Ctrl+9 with only three services
- **THEN** nothing happens

#### Scenario: Shift held

- **WHEN** the user presses Ctrl+Shift+2
- **THEN** the app doesn't switch and the key goes to the page

### Requirement: Shortcut numbers on hold

The app SHALL show the shortcut numbers next to Home (1) and the first eight sidebar services (2–9) after Ctrl (on macOS, Cmd or Ctrl) is held alone for 2 seconds, wherever the focus is in the window, and hide them when it is released or the window loses focus. Another key pressed before they appear MUST cancel them; once shown they SHALL stay while the modifier is held. They MUST NOT show while the workspace is locked.

#### Scenario: Holding Ctrl

- **WHEN** the user holds Ctrl alone for 2 seconds
- **THEN** numbers appear next to Home and the services, and disappear when Ctrl is released

#### Scenario: Ctrl+C

- **WHEN** the user presses Ctrl and then C within 2 seconds
- **THEN** no numbers appear

### Requirement: Overlays above services

The app SHALL hide the active service page while any of its own dialogs, menus or overlays that must appear above it is open, and SHALL show the page again only once the last such overlay has closed.

#### Scenario: Nested dialogs

- **WHEN** a confirmation dialog opens from another open dialog and the inner one closes
- **THEN** the service page stays hidden until the outer dialog is also closed

### Requirement: Closing the window

The app SHALL, when the window is closed with "Close to tray" off (or with no tray available), quit on Windows; on macOS the app SHALL stay running without a window, as macOS apps do. With "Close to tray" on and the tray icon present, closing SHALL hide the window instead, on both platforms, and the app SHALL keep running.

#### Scenario: Close on Windows

- **WHEN** the user clicks Close on Windows with Close to tray off
- **THEN** the app quits

#### Scenario: Close on macOS

- **WHEN** the user closes the window on macOS with Close to tray off
- **THEN** the window closes and the app keeps running in the Dock

### Requirement: Reopening from the Dock

The app SHALL, on macOS only, open a new window when the Dock icon is clicked while the app has no windows, and SHALL show, restore and focus the existing window when the Dock icon is clicked while that window is hidden (for example to the menu bar by "Close to tray" or "Minimize to tray") or minimized.

#### Scenario: Dock click after closing

- **WHEN** the user closes the window on macOS and then clicks the Dock icon
- **THEN** a new window opens with the services

#### Scenario: Dock click after hiding to the menu bar

- **WHEN** "Close to tray" or "Minimize to tray" is on, the user closes or minimizes the window on macOS so it hides to the menu bar, and then clicks the Dock icon
- **THEN** the same window comes back and has focus, with its services still running

### Requirement: One running copy

The app SHALL run as a single copy per user on Windows and macOS. Launching it while it is already running MUST NOT start a second copy; the new launch SHALL exit, and the running copy SHALL bring its window to the front: restored if minimized, shown if hidden to the tray or menu bar, and focused. If the running copy has no window (macOS after closing it), it SHALL open one.

#### Scenario: Launching again while open

- **WHEN** Largs Hub is running and the user starts it again from the Start menu, a shortcut or the Dock
- **THEN** no second window or tray icon appears, and the existing window comes to the front with focus

#### Scenario: Launching again while hidden to the tray

- **WHEN** the window is hidden to the tray or menu bar, or minimized, and the user starts the app again
- **THEN** the same window is shown, restored and focused, with its services still running

#### Scenario: Launching again with no window on macOS

- **WHEN** the user has closed the window on macOS (the app keeps running) and starts the app again, for example with `open -n`
- **THEN** the running copy opens a new window and no second copy starts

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
