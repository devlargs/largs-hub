# floating-video Specification

## Purpose

Keeps a playing YouTube video visible and playing in a small in-app floating player, inside the app window, while the user works in other services, and puts it back in the YouTube page when they return.

## Requirements

### Requirement: Which services are YouTube

The app SHALL treat a service as YouTube when its address is an http or https address on youtube.com, www.youtube.com or m.youtube.com. YouTube Music (music.youtube.com) and look-alike domains SHALL NOT count as YouTube.

#### Scenario: YouTube Music

- **WHEN** a service's address is https://music.youtube.com
- **THEN** it is not treated as a YouTube service and never floats its video

### Requirement: One YouTube service per workspace

The app SHALL refuse to add a second YouTube service, and SHALL refuse to change another service's address so that it newly points at YouTube while a YouTube service already exists. The Add Service dialog SHALL grey out the YouTube preset once the workspace has one and SHALL show "YouTube is already in your workspace" for a custom YouTube address. Editing the existing YouTube service, or renaming either of two YouTube services that a workspace already holds, SHALL still be allowed.

#### Scenario: Adding a second YouTube

- **WHEN** the workspace has a YouTube service and the user enters https://www.youtube.com as a custom service
- **THEN** the dialog shows "YouTube is already in your workspace" and the service is not added

#### Scenario: Editing the existing YouTube service

- **WHEN** the user renames the workspace's only YouTube service
- **THEN** the change is saved

### Requirement: Video floats when leaving YouTube

When the user leaves a YouTube service (for another service, Home, or an internal or disabled service) while its page is on YouTube and a video is playing, the app SHALL move the video into an in-app floating player in the bottom-right corner of the service area, drawn above whatever is on screen there and kept playing, on both Windows and macOS. Nothing SHALL float for a paused or ended video or a page that has left YouTube.

#### Scenario: Switch away during playback

- **WHEN** a YouTube video is playing and the user clicks another service in the sidebar
- **THEN** the video continues playing in a floating player in the bottom-right corner of the app, above the other service

#### Scenario: Paused video

- **WHEN** the YouTube video is paused and the user switches to another service
- **THEN** no floating player opens

#### Scenario: Going Home

- **WHEN** a YouTube video is playing and the user presses Ctrl+1 to go Home
- **THEN** the video moves into the floating player, above the Home page

### Requirement: Returning to YouTube puts the video back

When the user switches back to the YouTube service, the app SHALL close its floating player and the video SHALL continue in the YouTube page.

#### Scenario: Click YouTube in the sidebar

- **WHEN** a video is floating and the user clicks the YouTube service
- **THEN** the floating player closes and the video is shown in the page

### Requirement: Closing the floating player

When the user closes the floating player with its close button, the video SHALL be paused and the app SHALL stay on the service the user is using. Closing the player SHALL end the float: the YouTube service SHALL go back to being throttled in the background and SHALL be hibernated when idle like any other service.

#### Scenario: Close button

- **WHEN** the user clicks the floating player's close button
- **THEN** the player closes, the video pauses and the app does not switch to YouTube

#### Scenario: Hibernation after closing the player

- **WHEN** the user closes the floating player and stays on other services past the hibernation idle time
- **THEN** the YouTube service is hibernated like any other idle service

### Requirement: Locking closes the floating player

When the workspace locks, the app SHALL close every floating player, and while the workspace is locked no video SHALL be floated. A video whose player closed this way SHALL keep playing in the hidden YouTube page and SHALL stay audible until the user pauses it, unless the YouTube service's Sound switch is off.

#### Scenario: Auto-lock during playback

- **WHEN** a video is floating and the workspace locks
- **THEN** the floating player closes so the video is not shown over the lock screen, and the video's sound carries on

#### Scenario: Unlocking after a floating video locked

- **WHEN** the workspace unlocks after locking with a floating video
- **THEN** the video is still playing in the YouTube page and no floating player reopens until the user leaves YouTube again

### Requirement: Floating video keeps its service awake

While a service's video is floating, the app SHALL NOT hibernate that service for being idle, and SHALL keep the hidden page running at full speed so playback continues smoothly.

#### Scenario: Idle timeout during a floating video

- **WHEN** the hibernation idle time passes while a YouTube video is floating
- **THEN** the YouTube service is not hibernated and the video keeps playing

### Requirement: Floating ends with the service view

When the YouTube service's view is closed (disabled, removed, its address changed or the window closed), the app SHALL forget its floating player.

#### Scenario: Disabling YouTube

- **WHEN** a video is floating and the user disables the YouTube service
- **THEN** the floating player goes away with the service's page

### Requirement: Back to YouTube button

When the user presses the floating player's "Back to YouTube" button, the app SHALL switch to the YouTube service (as a sidebar click would) and the video SHALL continue in the YouTube page. While the workspace is locked, the app SHALL NOT switch services this way.

#### Scenario: Back to YouTube

- **WHEN** a video is floating over Gmail and the user presses Back to YouTube on the player
- **THEN** the app shows the YouTube service with the video playing in the page

### Requirement: Floating player stays inside the app window

The floating player SHALL be part of the app window: it SHALL never extend past the service area (right of the sidebar, below the titlebar and find bar, left of the automation panel), SHALL stay inside it when the window is resized or the find bar or automation panel opens or closes, and SHALL NOT be shown over other applications or the desktop.

#### Scenario: Shrinking the window

- **WHEN** a video is floating and the user makes the app window smaller
- **THEN** the player stays fully inside the service area

#### Scenario: Another application in front

- **WHEN** a video is floating and the user brings another application's window in front of Largs Hub
- **THEN** the player is covered with the app window instead of floating above the other application

### Requirement: Moving the floating player

The user SHALL be able to drag the floating player to any position inside the service area; it SHALL stop at the area's edges. A click on the player's video without dragging SHALL toggle play and pause and SHALL NOT end the float.

#### Scenario: Dragging past the edge

- **WHEN** the user drags the player towards the sidebar beyond the service area's left edge
- **THEN** the player stops against the left edge of the service area

#### Scenario: Click to pause

- **WHEN** the user clicks the floating video without dragging
- **THEN** the video pauses and the player stays open

### Requirement: Floating player hides under app dialogs

While an app dialog or overlay that hides the active service view is open, the floating player SHALL be hidden as well, and SHALL be shown again when the last such dialog closes, unless the float ended meanwhile.

#### Scenario: Opening Settings

- **WHEN** a video is floating and the user opens Settings
- **THEN** the player is hidden while Settings is open and reappears, still playing, when Settings closes
