# privacy-controls Specification

## Purpose

Keeps what's on screen and what a service does under the user's control: blurring or covering a service's page from onlookers, listing hidden services, and switching a service's sound and notifications on or off.

## Requirements

### Requirement: Per-service privacy switches

A service's right-click menu in the sidebar SHALL offer "Blur when inactive" and "Privacy mode" checkboxes, and a Permissions section with "Notifications" and "Sound" checkboxes. Each change SHALL be remembered for that service and take effect without reloading it. The built-in Todo service MUST NOT offer these switches.

#### Scenario: Toggling from the menu

- **WHEN** the user right-clicks a service and ticks Privacy mode
- **THEN** the cover appears on that service's page straight away and stays on across relaunches

#### Scenario: Todo service

- **WHEN** the user right-clicks the Todo service
- **THEN** its menu has no Blur when inactive, Privacy mode, Notifications or Sound items

### Requirement: Blur when inactive

For a service with Blur when inactive on, the app SHALL blur the service's page while the app window doesn't have focus and remove the blur when the window gets focus back. The blur is purely visual: the page keeps working underneath. A service shown while the window is unfocused SHALL appear blurred if its switch is on. Turning the switch off MUST remove any blur straight away; turning it on while the window is already unfocused SHALL blur the page straight away.

#### Scenario: Switching to another app

- **WHEN** the active service has Blur when inactive on and the user switches to another application
- **THEN** the service's page is blurred

#### Scenario: Coming back

- **WHEN** the user returns to the app window
- **THEN** the blur is removed and the service has keyboard focus

#### Scenario: Switch off while blurred

- **WHEN** the user turns Blur when inactive off while the page is blurred
- **THEN** the blur goes away immediately

### Requirement: Privacy cover

For a service with Privacy mode on, the app SHALL draw a dark cover over part of the service's page: a vertical cover from the top over a share of the page's height and a horizontal cover from the left over a share of its width. The covers SHALL never block clicks or typing on the page, and SHALL be re-applied after every page load or navigation.

#### Scenario: Default cover

- **WHEN** Privacy mode is turned on with default settings
- **THEN** the top 50% of the page is covered, fully opaque, with diagonal stripes, and no left cover is shown

#### Scenario: Navigating

- **WHEN** a service with Privacy mode on loads a new page
- **THEN** the cover is drawn again on the new page

### Requirement: Cover size and opacity settings

Settings → Privacy SHALL offer four sliders from 0 to 100%: vertical cover size, vertical cover opacity, horizontal cover size and horizontal cover opacity. A size of 0 MUST turn that cover off. Defaults SHALL be 50% vertical size, 0% horizontal size and 100% opacity for both. These settings apply to every service with Privacy mode on, and a change SHALL be applied to open services when the slider is released.

#### Scenario: Turning the top cover off

- **WHEN** the user sets Vertical cover size to 0
- **THEN** services with Privacy mode on show no top cover

#### Scenario: Faint cover

- **WHEN** the user sets Vertical cover opacity to 60
- **THEN** the page shows faintly through the top cover

### Requirement: Cover pattern

Settings → Privacy SHALL offer a Cover pattern choice of No pattern, Diagonal stripes, Crosshatch, Horizontal lines, Grid or Dots, with a swatch of the chosen one, defaulting to Diagonal stripes. The pattern SHALL apply to both covers on every service with Privacy mode on, straight away.

#### Scenario: Plain cover

- **WHEN** the user chooses No pattern
- **THEN** both covers become plain dark panels in every service with Privacy mode on

### Requirement: Cover lifts for full-screen media

The privacy cover SHALL step aside while the page shows something in full screen (for example a video's full-screen button, on any service) and while WhatsApp's media viewer shows a photo or video, and SHALL come back as soon as it closes. On WhatsApp the cover MUST NOT lift over ordinary chat photos; in a very small window it may stay over the viewer.

#### Scenario: Full-screen video

- **WHEN** a video in a service with Privacy mode on is made full screen
- **THEN** the cover is hidden until full screen ends

#### Scenario: WhatsApp media viewer

- **WHEN** the user opens a photo from a WhatsApp chat
- **THEN** the cover is hidden while the viewer is open and comes back when it closes

#### Scenario: Chat photo

- **WHEN** a WhatsApp chat shows photos as thumbnails in the conversation
- **THEN** the cover stays in place

### Requirement: Hidden services list

Settings → Privacy SHALL list the services hidden from the sidebar, in sidebar order, each with its icon, name, address and an Unhide button, and mark disabled ones as "Disabled". Unhide SHALL put the service back in the sidebar. With none hidden, the list SHALL say so and explain how to hide one.

#### Scenario: Unhiding

- **WHEN** the user clicks Unhide next to a hidden service
- **THEN** the service returns to the sidebar and leaves the list

#### Scenario: Nothing hidden

- **WHEN** no service is hidden
- **THEN** the list shows "No hidden services. Right-click a service in the sidebar and choose Hide service."

### Requirement: Sound switch

With a service's Sound switch off, the app SHALL mute the service's page audio and make its native notifications silent (Windows toasts and macOS Notification Center alike), without reloading the page. Sound SHALL be on by default.

#### Scenario: Muting a service

- **WHEN** the user turns Sound off for a service
- **THEN** the service's chimes and page audio stop and its notifications arrive without a sound

#### Scenario: Unmuting

- **WHEN** the user turns Sound back on
- **THEN** the service can play sound again, unless the workspace is locked

### Requirement: Notifications switch

With a service's Notifications switch off, the app SHALL refuse that service's pages permission to show notifications, so none of its native notifications are shown. Notifications SHALL be on by default.

#### Scenario: Turning notifications off

- **WHEN** the user turns Notifications off for a service
- **THEN** the service's pages can no longer show desktop notifications

### Requirement: Blur survives page loads

While the app window is unfocused, a service shown blurred because its Blur when inactive switch is on SHALL stay blurred when its page reloads or navigates, including a reload the app starts itself (such as retrying a page that failed to load), until the window gets focus back.

#### Scenario: Page reloads while unfocused

- **WHEN** the active service is blurred because the window is unfocused and its page reloads or navigates
- **THEN** the new page is blurred too, until the window gets focus back

#### Scenario: Page loads while focused

- **WHEN** the window has focus and the active service's page reloads
- **THEN** the new page is not blurred
