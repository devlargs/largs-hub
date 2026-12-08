# floating-video Specification

## Purpose

Keeps a playing YouTube video visible and playing in a floating, always-on-top player while the user works in other services, and puts it back in the YouTube page when they return.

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

When the user leaves a YouTube service (for another service, Home, or an internal or disabled service) while its page is on YouTube and a video is playing, the app SHALL move the video into the system's Picture-in-Picture player, which stays on top of every window and keeps playing, on both Windows and macOS. Nothing SHALL float for a paused or ended video, a page that has left YouTube, or a page that disallows Picture-in-Picture.

#### Scenario: Switch away during playback

- **WHEN** a YouTube video is playing and the user clicks another service in the sidebar
- **THEN** the video continues playing in a floating player on top of the app

#### Scenario: Paused video

- **WHEN** the YouTube video is paused and the user switches to another service
- **THEN** no floating player opens

#### Scenario: Going Home

- **WHEN** a YouTube video is playing and the user presses Ctrl+1 to go Home
- **THEN** the video moves into the floating player

### Requirement: Returning to YouTube puts the video back

When the user switches back to the YouTube service, the app SHALL close its floating player and the video SHALL continue in the YouTube page.

#### Scenario: Click YouTube in the sidebar

- **WHEN** a video is floating and the user clicks the YouTube service
- **THEN** the floating player closes and the video is shown in the page

### Requirement: Back to tab button

When the user presses the floating player's "back to tab" button while the video is still playing, the app SHALL switch to the YouTube service (as a sidebar click would), restoring, showing and focusing the main window if it was minimized or hidden. While the workspace is locked, the app SHALL NOT switch services or bring the window forward this way.

#### Scenario: Back to tab from a minimized window

- **WHEN** the main window is minimized and the user presses back to tab on the floating player
- **THEN** the window is restored and focused with the YouTube service on screen and the video playing in the page

### Requirement: Closing the floating player

When the user closes the floating player with its close button, the video SHALL be paused and the app SHALL stay on the service the user is using. Closing the player SHALL end the float: the YouTube service SHALL go back to being throttled in the background and SHALL be hibernated when idle like any other service.

#### Scenario: Close button

- **WHEN** the user clicks the floating player's close button
- **THEN** the player closes, the video pauses and the app does not switch to YouTube

#### Scenario: Hibernation after closing the player

- **WHEN** the user closes the floating player and stays on other services past the hibernation idle time
- **THEN** the YouTube service is hibernated like any other idle service

### Requirement: Locking closes the floating player

When the workspace locks, the app SHALL close every floating player, and while the workspace is locked no video SHALL be floated.

#### Scenario: Auto-lock during playback

- **WHEN** a video is floating and the workspace locks
- **THEN** the floating player closes so the video is not shown over the lock screen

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
