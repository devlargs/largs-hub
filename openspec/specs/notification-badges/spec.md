# notification-badges Specification

## Purpose

Shows how many unread items each service has, in the sidebar, on the taskbar button (Windows) or Dock icon (macOS) and on the tray icon, and tells the user about the phone paired with Google Messages. The per-service Notifications and Sound switches decide whether a service is counted, may show native notifications, and may make sound.

## Requirements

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

### Requirement: Gmail unread count from the server

For a service whose address is on mail.google.com, gmail.com or inbox.google.com, the app SHALL read the unread count from Gmail's server-side feed using the service's own sign-in, counting only the Primary inbox category, and SHALL fall back to the whole inbox only when the Primary feed gives no count.

#### Scenario: Promotions do not inflate the badge

- **WHEN** the Primary category has 2 unread conversations and the whole inbox has 150
- **THEN** the Gmail service's count is 2

#### Scenario: Primary feed unavailable

- **WHEN** the Primary category feed returns no count but the whole-inbox feed reports 7
- **THEN** the Gmail service's count is 7

### Requirement: Gmail feed timing and fallback

The app SHALL read the Gmail feed about every 20 seconds, once after the page finishes loading, and 1 and 6 seconds after each page title change. While the feed has delivered a count within the last 60 seconds, title and page readings SHALL be ignored for that service; when the feed is unavailable (signed out, network error, not a feed response) the title count SHALL be used instead.

#### Scenario: New email arrives

- **WHEN** Gmail's title changes because a new email arrived
- **THEN** the feed is read again within about a second and the badge updates

#### Scenario: Signed out of Gmail

- **WHEN** every feed request fails or returns a sign-in page instead of a feed
- **THEN** the count falls back to the number in the Gmail page title

### Requirement: Messenger unread count from the page

For a service on messenger.com or facebook.com (or a subdomain) whose title has no count, the app SHALL use, in order: an "N unread" label on the chats or messages navigation; a number-only badge (such as "3" or "99+") on the Chats or Messages item; the number of visible conversation rows marked unread, including ones marked unread by hand; a legacy favicon badge, as 1. Facebook's notification bell and numbers inside an open conversation SHALL NOT count.

#### Scenario: Thread marked unread by hand

- **WHEN** the Messenger title has no count and two conversation rows are labelled unread
- **THEN** the service's count is 2

#### Scenario: Facebook notification jewel

- **WHEN** the only unread indicator on the page is labelled "Notifications, 5 unread"
- **THEN** the service's count is 0

#### Scenario: Rail count preferred over rows

- **WHEN** the Chats navigation item reports "7 unread" and three unread rows are rendered
- **THEN** the service's count is 7

### Requirement: WhatsApp unread count from the page

For a service whose address is on whatsapp.com (or a subdomain), when the title carries no count, the app SHALL sum the unread-message badges in the chat list, counting a badge with no readable number as 1, and SHALL leave out the badge on the "Archived" entry.

#### Scenario: Several unread chats

- **WHEN** the WhatsApp title has no count and the chat list shows badges of 3 and 2 and one badge without a number
- **THEN** the service's count is 6

#### Scenario: Archived chats are not counted

- **WHEN** the only unread badge is on the "Archived" entry
- **THEN** the service's count is 0

### Requirement: Polling rate follows what the app is doing

The app SHALL re-read page-based counts every 3 seconds for the service on screen while the window is focused and not minimized, every 20 seconds for every other service (and for the on-screen one while the window is unfocused or minimized), and every 60 seconds for those background services while the computer runs on battery. Polling SHALL pause while the computer is suspended and SHALL catch up with an immediate reading on resume.

#### Scenario: Background service on battery

- **WHEN** a service is not on screen and the computer is on battery
- **THEN** its page count is read every 60 seconds and never stops

#### Scenario: Active service on battery

- **WHEN** the on-screen service's window is focused and the computer is on battery
- **THEN** its page count is still read every 3 seconds

#### Scenario: Resume from sleep

- **WHEN** the computer resumes from suspend
- **THEN** each service's count is read immediately rather than at the next interval

### Requirement: Decreases are debounced, increases are immediate

A higher count SHALL be shown at once. A lower count read from a page SHALL only be shown once the same lower value has been read twice in a row, so a badge does not blink to zero while a page re-renders. A lower count from Gmail's server feed SHALL be shown at once.

#### Scenario: One-poll blip to zero

- **WHEN** a service with a count of 5 reads 0 once and then 5 again
- **THEN** the badge stays at 5 throughout

#### Scenario: Confirmed decrease

- **WHEN** a service with a count of 5 reads 2 on two consecutive readings
- **THEN** the badge drops to 2 after the second reading

#### Scenario: New message

- **WHEN** a service with a count of 2 reads 3
- **THEN** the badge shows 3 immediately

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

### Requirement: Sidebar unread badge

The sidebar SHALL show a red badge with the unread count on each counted service's icon whose count is above 0, capped at "99+" for counts over 99, and the service button's accessible name SHALL include "N unread". A disabled service's accessible name SHALL say "disabled" instead of a count.

#### Scenario: Large count

- **WHEN** a counted service has 150 unread
- **THEN** its sidebar badge reads "99+"

#### Scenario: Screen reader name

- **WHEN** an enabled service named Gmail has 3 unread
- **THEN** its sidebar button is announced as "Gmail, 3 unread"

### Requirement: Badges survive reloads and hibernation

The sidebar SHALL show the counts the app already knows as soon as the interface loads, including after the interface itself reloads. A hibernated service SHALL keep its last known count until its view is reopened.

#### Scenario: Hibernated service keeps its badge

- **WHEN** a service with 3 unread is hibernated for being idle
- **THEN** its sidebar badge still shows 3

### Requirement: Taskbar overlay badge (Windows only)

On Windows the app SHALL show the total unread count of all counted services as a red overlay badge with white digits on the taskbar button, capped at "99+", described as "1 notification" or "N notifications", and SHALL remove the overlay when the total is 0. The badge SHALL be re-applied when the window is shown or restored.

#### Scenario: Total across services

- **WHEN** Gmail has 2 unread and Slack has 3
- **THEN** the taskbar button shows a "5" overlay

#### Scenario: Everything read

- **WHEN** the total drops to 0
- **THEN** the taskbar overlay is removed

### Requirement: Dock badge (macOS only)

On macOS the app SHALL show the total unread count of all counted services as the Dock icon badge, capped at "99+", with no badge at 0, and SHALL clear the Dock badge when the main window is closed while the app stays running.

#### Scenario: Window closed on macOS

- **WHEN** the user closes the main window on macOS while 5 items are unread
- **THEN** the Dock badge is cleared

### Requirement: Attention request on new unread items

When a service's count goes up while the main window is not focused, the app SHALL ask the operating system to draw attention to the window (flashing the taskbar button on Windows), and SHALL stop when the window gains focus.

#### Scenario: Message arrives in the background

- **WHEN** a counted service's count rises while another application is focused
- **THEN** the app's window requests the user's attention until it is focused

### Requirement: Tray icon badge

While the tray icon exists (close to tray or minimize to tray is on; the notification area on Windows, the menu bar on macOS), the app SHALL replace the tray icon with an unread badge image showing the total when it is above 0, set its tooltip to "Largs Hub — N unread" (or "Largs Hub" at 0), and list every enabled, non-hidden service in the tray menu as "Name (N)" when it has unread items or "Name" otherwise.

#### Scenario: Tray with unread items

- **WHEN** the tray exists and Gmail has 3 unread out of a total of 3
- **THEN** the tray icon shows a "3" badge, the tooltip reads "Largs Hub — 3 unread" and the menu lists "Gmail (3)"

#### Scenario: Tray with nothing unread

- **WHEN** the total is 0
- **THEN** the tray shows the normal app icon and the tooltip "Largs Hub"

### Requirement: Notifications switch controls native notifications

The app SHALL refuse a service's pages the notification permission while that service's Notifications switch is off, so the service shows no native notifications, and SHALL allow it while the switch is on (the default).

#### Scenario: Notifications off

- **WHEN** a service with Notifications off tries to show a desktop notification
- **THEN** no notification appears

### Requirement: Sound switch and lock silence a service

While a service's Sound switch is off, the app SHALL mute the service page's own audio and SHALL make every native notification it shows silent (no operating-system notification sound), without reloading the page. While the workspace is locked, the app SHALL mute the service page's own audio and show none of its notifications. Turning Sound back on, or unlocking, SHALL restore both. Call windows already open SHALL keep their audio.

#### Scenario: Sound off

- **WHEN** a service with Sound off shows a notification
- **THEN** the notification appears without a sound and the page's own chimes are muted

#### Scenario: Workspace locks

- **WHEN** the workspace locks
- **THEN** every service is muted and shows no notifications until the workspace is unlocked

#### Scenario: Sound toggled without reload

- **WHEN** the user turns a service's Sound switch back on
- **THEN** its next notification plays a sound and the page was not reloaded

### Requirement: Google Messages phone status

For a service on messages.google.com, the app SHALL read the paired phone's status from the page's banners about every 15 seconds, after each page load and on each title change, SHALL show nothing while no phone is paired, and SHALL drop the status when the service's view is closed (including by hibernation).

#### Scenario: Not paired

- **WHEN** Google Messages shows its pairing QR page
- **THEN** no phone status is shown

#### Scenario: Service hibernated

- **WHEN** a Google Messages service showing a low-battery status is hibernated
- **THEN** its phone status is no longer shown

### Requirement: Phone status wording

The app SHALL describe the phone status with this priority: "Phone not reachable" when a banner says the phone cannot be reached; otherwise "Phone battery low, charge it" when a banner reports low battery and no banner reports it restored, charging or charged; otherwise "Phone on mobile data", "Phone on Wi-Fi" or "Phone connected".

#### Scenario: Unreachable beats low battery

- **WHEN** the banners say both the battery is low and the app is trying to reach the phone
- **THEN** the status reads "Phone not reachable"

#### Scenario: Charging clears a stale low battery

- **WHEN** one banner says the battery is low and another says it is charging
- **THEN** the battery is not reported as low

### Requirement: Phone status in the titlebar and sidebar

While a Google Messages service with a known phone status is on screen, the titlebar SHALL show a chip with the status icon and text, with a tooltip noting it is as Google Messages reports it. The sidebar SHALL mark that service's icon in its bottom-right corner, and add the status text to its tooltip and accessible name, only when the phone is not reachable (error colour) or its battery is low (warning colour).

#### Scenario: Low battery mark

- **WHEN** the paired phone's battery is reported low
- **THEN** the service's sidebar icon carries a battery mark and its tooltip reads "<name> – Phone battery low, charge it"

#### Scenario: Mobile data is informational only

- **WHEN** the phone is reachable, its battery fine and it is on mobile data
- **THEN** the titlebar chip reads "Phone on mobile data" and the sidebar icon carries no mark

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
