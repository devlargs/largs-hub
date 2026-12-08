# messaging-automation Specification

## Purpose

Lets the user automate a Messenger or WhatsApp service from a side panel: send a message now, schedule one for a time of day, repeat messages, emoji bursts or random lines from saved message lists at random intervals, and run call cycles that keep calling until the other person reacts. Tasks keep running in the background, survive page reloads and app restarts, and can be cleared automatically by an auto-stop timer. Syncing scheduled automation between signed-in computers is part of cloud sync and out of scope here.

## Requirements

### Requirement: Automation panel availability

The app SHALL offer the automation panel only for services whose address is Messenger (messenger.com or one of its subdomains) or WhatsApp (whatsapp.com or one of its subdomains), through an Automation button in the title bar that toggles the panel, and SHALL close the panel when the user switches to a service that has no automation.

#### Scenario: Automation button on a Messenger service

- **WHEN** the active service is a Messenger or WhatsApp service
- **THEN** the title bar shows an Automation button
- **AND** clicking it opens the panel titled "Messenger automation" or "WhatsApp automation", and clicking it again closes it

#### Scenario: Switching to another kind of service

- **WHEN** the panel is open and the user switches to a service that is neither Messenger nor WhatsApp
- **THEN** the panel closes and the Automation button is no longer shown

#### Scenario: Activity indicator

- **WHEN** the active service has at least one scheduled or running task
- **THEN** the Automation button shows a small accent dot

#### Scenario: Lookalike Messenger host

- **WHEN** the active service's host contains "messenger" but is not messenger.com or a subdomain of it (for example `notmessenger.example.com` or `messenger.example.org`)
- **THEN** no Automation button is shown and the app refuses to start automation tasks for that service

### Requirement: Panel and service split layout

The app SHALL show the panel as a column on the right of the content area next to the service, sized to 30% of the space right of the sidebar but never narrower than 300 px or wider than 460 px, and SHALL keep the service visible beside it while at least 360 px remain for the service; otherwise the panel SHALL cover the whole content area. The panel SHALL follow window resizes, stack its side-by-side fields when narrower than 340 px, and close on Escape.

#### Scenario: Wide window

- **WHEN** the panel opens and the area right of the sidebar is 1200 px wide
- **THEN** the panel is 360 px wide and the conversation stays visible in the remaining 840 px

#### Scenario: Panel shrinks to keep the service usable

- **WHEN** the area right of the sidebar is 700 px wide
- **THEN** the panel is 300 px wide and the service keeps 400 px

#### Scenario: Window too narrow for a split

- **WHEN** the area right of the sidebar is narrower than 660 px
- **THEN** the panel covers the whole area and the service is not shown beside it

#### Scenario: Closing restores the service

- **WHEN** the panel is closed with its close button or Escape
- **THEN** the service view takes the full content area again

### Requirement: Task types offered

The app SHALL offer the same six functions on both Messenger and WhatsApp, as tabs labelled "Send now", "Schedule", "Interval", "Emoji", "Call cycle" and "Random list", each with a short description of what it does, and SHALL refuse to start any task for a service that is not Messenger or WhatsApp, does not exist, or whose page is not loaded.

#### Scenario: Starting on an unloaded service

- **WHEN** the user starts a task while the service's page is not loaded
- **THEN** the task is not started and the panel shows "Service is not loaded"

#### Scenario: Start button availability

- **WHEN** a message tab's message is blank, the Emoji tab's emoji is blank, or no list is chosen on the Random list tab
- **THEN** the start button is disabled

### Requirement: Sending a message

The app SHALL send a message by typing it into the compose box of the conversation currently open in the service and clicking the page's send button, replacing anything already typed in the compose box, waiting up to about 2 seconds for each of those controls to appear. Messages SHALL be 1 to 5000 characters. When "Send now" fails because the page could not run the send (for example while it reloads or navigates), the panel SHALL show "Could not run in the page", and SHALL show "Service is not loaded" only when the service's page is gone.

#### Scenario: Send now succeeds

- **WHEN** the user enters a message on the "Send now" tab and clicks Send with a conversation open
- **THEN** the message is sent into that conversation, the panel shows "Sent!" and the message field is cleared
- **AND** no entry is added to the running tasks list

#### Scenario: No conversation open

- **WHEN** the user clicks Send and the page has no compose box
- **THEN** the panel shows "Chat input not found — open a conversation first"

#### Scenario: Send button missing

- **WHEN** the compose box is found but no send button appears
- **THEN** the panel shows "Send button not found"

#### Scenario: Page can't run the send

- **WHEN** the user clicks Send while the service's page is loaded but can't run the send (it is reloading or navigating, or the send throws)
- **THEN** the panel shows "Could not run in the page", not "Service is not loaded"

#### Scenario: Message too long

- **WHEN** the user starts a task whose message is longer than 5000 characters
- **THEN** the task is refused with "Message is required"

### Requirement: Scheduled message

The app SHALL send a scheduled message once, at the next occurrence of the chosen local time of day (24-hour HH:MM), which is tomorrow when that time today has already passed or is exactly now, and SHALL remove the task from the list only after the message was sent. Hours above 23 or minutes above 59 SHALL be refused with "Invalid time". When the message can't be sent at its time, the task SHALL stay in the list showing why ("Chat input not found — open a conversation", "Send button not found", "Could not run in the page", or "Waiting for the service to load" while a missing service page is loaded in the background) and SHALL be tried again every 15 seconds. Retrying SHALL stop one hour after the scheduled time, leaving the task listed as "Not sent — couldn't be sent within an hour of its time" until the user stops it. A scheduled message whose service is removed or disabled SHALL be stopped.

#### Scenario: Time later today

- **WHEN** at 09:00 the user schedules a message for 21:00
- **THEN** the task appears in the list with a countdown and the message is sent at 21:00 today
- **AND** the task then disappears from the list

#### Scenario: Time already passed

- **WHEN** at 22:00 the user schedules a message for 21:00
- **THEN** the message is sent at 21:00 tomorrow

#### Scenario: Message field cleared after scheduling

- **WHEN** a scheduled or interval task starts successfully
- **THEN** the message field is cleared and no success text is shown

#### Scenario: No conversation open at the scheduled time

- **WHEN** a message is scheduled for 21:00 and at 21:00 the service shows no message box
- **THEN** the task stays in the list showing "Chat input not found — open a conversation"
- **AND** the message is sent within 15 seconds of the user opening a conversation, and the task then disappears

#### Scenario: Service page not loaded at the scheduled time

- **WHEN** a message is scheduled for 21:00 and at 21:00 the service has no page loaded
- **THEN** the page is loaded in the background and the task shows "Waiting for the service to load"
- **AND** the message is sent once the page is ready

#### Scenario: Still unsendable an hour later

- **WHEN** a message scheduled for 21:00 still can't be sent at 22:00
- **THEN** it stops being retried and stays in the list as "Not sent — couldn't be sent within an hour of its time"

### Requirement: Late timers after sleep

The app SHALL re-check scheduled messages against the wall clock every minute and when the computer wakes from sleep, and SHALL send at once any scheduled message more than 30 seconds overdue.

#### Scenario: Computer slept past the scheduled time

- **WHEN** a message is scheduled for 21:00 and the computer wakes from sleep at 21:20 with the app still running
- **THEN** the message is sent straight away

### Requirement: Interval messages

The app SHALL repeat an interval message until stopped, waiting a random whole number of seconds between the chosen minimum and maximum (inclusive) before each send, with the next wait starting only after the previous send finishes. The minimum and maximum SHALL be at least 1 second and the minimum SHALL NOT exceed the maximum.

#### Scenario: Interval running

- **WHEN** the user starts interval messages with minimum 30 and maximum 120 seconds
- **THEN** the message is sent after a random 30–120 second delay, again and again, and the task row counts the sends

#### Scenario: Inverted range

- **WHEN** the minimum is larger than the maximum
- **THEN** the task is refused with "Min seconds must not exceed max seconds"

#### Scenario: Interval below one second

- **WHEN** the minimum or maximum is below 1
- **THEN** the task is refused with "Interval seconds must be at least 1"

### Requirement: Emoji bursts and recent emojis

The app SHALL repeatedly send the chosen emoji repeated a random 1 to "Max repeat" times at a random delay between the minimum and maximum seconds, with "Max repeat" a whole number from 1 to 100 and the emoji 1 to 100 characters. The app SHALL remember up to 16 emojis most recently used to start a burst, newest first and without duplicates, shared across all services and kept across restarts, and SHALL offer them as one-click choices under "Recent".

#### Scenario: Burst sent

- **WHEN** the user starts an emoji burst with ❤️ and Max repeat 5
- **THEN** each send contains between one and five ❤️

#### Scenario: Max repeat out of range

- **WHEN** Max repeat is 0, above 100 or not a whole number
- **THEN** the task is refused with "Max repeat must be between 1 and 100"

#### Scenario: Re-using a recent emoji

- **WHEN** the user starts a burst with an emoji already in the recent list
- **THEN** that emoji moves to the front instead of appearing twice

#### Scenario: No recent emojis yet

- **WHEN** no burst has ever been started
- **THEN** the Recent area reads "Emojis you burst show up here, ready to pick again."

### Requirement: Saved message lists

The app SHALL let the user create, edit, search and delete saved message lists, each with a name of 1 to 80 characters and 1 to 200 messages of up to 5000 characters, entered one per line with blank lines and surrounding spaces ignored. Lists SHALL be shared by all services, shown most recently changed first, filtered by a case-insensitive name search, and paged 10 per page. Saving SHALL show the reason when a list is rejected.

#### Scenario: Creating a list selects it

- **WHEN** the user creates a list named "Good morning lines" with three lines
- **THEN** the list is saved, shown as "3 messages" and selected for the Random list task

#### Scenario: Invalid list

- **WHEN** the user saves a list with a blank name, no messages, or more than 200 messages
- **THEN** the list is not saved and the editor shows "Name is required", "Add at least one message" or "A list can hold at most 200 messages"

#### Scenario: Searching lists

- **WHEN** the user types part of a list's name in any letter case into "Search lists…"
- **THEN** only lists whose names contain it are shown, and "No list matches that search." is shown when none do

#### Scenario: Deleting a list in use

- **WHEN** the user deletes a list that a running Random list task was started from
- **THEN** the list is removed but the running task keeps sending from the messages it started with

### Requirement: Random messages from a list

The app SHALL repeatedly send a message picked at random from the chosen list at a random delay between the minimum and maximum seconds, never sending the same entry twice in a row unless the list has only one message. The task SHALL use a copy of the list's messages taken when it starts, so later edits do not change a running task.

#### Scenario: No immediate repeats

- **WHEN** a Random list task runs on a list with two or more messages
- **THEN** consecutive sends are always different entries of the list

#### Scenario: No list chosen

- **WHEN** the Random list tab has no list selected
- **THEN** the start button is disabled

### Requirement: Call cycle

The app SHALL, for a call cycle, wait a random delay between the minimum and maximum seconds (each at least 5), place a voice call in the conversation open in the service, let it ring for up to the "Wait to ring" seconds (at least 5), then either stop the cycle and keep the call connected if it was answered, or hang up and start the next wait if it was not. When no call button is found the attempt SHALL count as failed and the cycle SHALL wait and retry.

#### Scenario: Call answered

- **WHEN** the other person picks up a cycle call
- **THEN** the cycle ends, the task leaves the list and the call stays connected

#### Scenario: Call not answered

- **WHEN** a cycle call rings for the full "Wait to ring" time without being answered
- **THEN** the call is hung up and the next attempt is placed after a new random delay

#### Scenario: Wait below five seconds

- **WHEN** the minimum or maximum wait is below 5 seconds, or "Wait to ring" is below 5 seconds
- **THEN** the task is refused with "Wait seconds must be at least 5" or "Ring seconds must be at least 5"

#### Scenario: No conversation open

- **WHEN** an attempt finds no call button
- **THEN** the task row shows "Call button not found" and the cycle retries after the next delay

### Requirement: Messenger call cycle popup

On Messenger the app SHALL place each cycle call in an in-app call window that opens muted and minimized without taking focus, presses the call page's "Start call" button itself and shows an "Ending call in Ns" countdown while it rings. A call counts as answered once the call's duration timer is seen counting; if no call window appears within about 8 seconds of the click, the attempt SHALL count as unanswered. Calls placed by hand SHALL open audible and visible.

#### Scenario: Cycle call rings in the background

- **WHEN** a Messenger cycle call is placed
- **THEN** its call window opens minimized (to the taskbar on Windows, the Dock on macOS) with its sound muted

#### Scenario: Cycle call answered on Messenger

- **WHEN** the call window's duration timer starts counting
- **THEN** the countdown pill disappears and the call window is restored, shown and focused

#### Scenario: Manual call during a cycle

- **WHEN** the user starts a Messenger call by hand while a cycle is running
- **THEN** the call window opens normally, audible and in front

### Requirement: WhatsApp call cycle in the page

On WhatsApp the app SHALL place each cycle call inside the WhatsApp page, using the chat header's voice-call option (through its Call menu when voice and video share one button), with the service muted while the call rings and its usual sound restored once the call is answered or hung up. The call counts as answered once its duration timer is seen counting; if the call controls never appear within 8 seconds, or disappear before it connects, the attempt SHALL count as unanswered.

#### Scenario: No voice option

- **WHEN** the Call menu opens but has no voice entry
- **THEN** the task row shows "Voice call option not found" and the cycle retries

#### Scenario: Declined call

- **WHEN** the other person declines the WhatsApp call while it rings
- **THEN** the attempt counts as unanswered, the service's sound is restored and the next attempt is scheduled

### Requirement: Call cycle stops when noticed

The app SHALL check the open conversation about every 2 seconds during a call cycle and SHALL end the cycle, hanging up any ringing call, as soon as a new reply, a new read receipt (Messenger "Seen", WhatsApp blue ticks) or a typing indicator (on WhatsApp also "recording audio") appears compared with when the cycle started. Call rows the cycle creates SHALL NOT count as replies. The panel SHALL say why the cycle stopped.

#### Scenario: Reply arrives

- **WHEN** the other person sends a message during a call cycle
- **THEN** the cycle ends and the panel shows "Call cycle stopped — they replied"

#### Scenario: Seen before the cycle started

- **WHEN** the conversation already showed a read receipt when the cycle started
- **THEN** that receipt alone does not stop the cycle

#### Scenario: Typing indicator

- **WHEN** the other person starts typing
- **THEN** the cycle ends and the panel shows "Call cycle stopped — they started typing"

### Requirement: Cycle calls behind the workspace lock

The app SHALL keep running automation while the workspace is locked, SHALL keep a ringing Messenger cycle call window hidden (not minimized) while the workspace is locked, and SHALL hold an answered cycle call back until the workspace is unlocked, then bring it forward. On unlock, still-ringing cycle call windows SHALL return to minimized.

#### Scenario: Workspace locks during a ring

- **WHEN** the workspace locks while a Messenger cycle call is ringing
- **THEN** the call window is hidden so it cannot be restored from the taskbar or Dock past the lock screen

#### Scenario: Answered while locked

- **WHEN** a cycle call is answered while the workspace is locked
- **THEN** the call window stays out of sight until the user unlocks, and is then shown and focused

### Requirement: Running tasks list

The app SHALL list the active service's scheduled and running tasks in the panel, each showing its kind, a short preview (the message, "❤️ ×1-5", "every 30-120s · ring 30s", or "list name · N messages"), how many times it has fired, a countdown to its next run in m:ss or h:mm:ss, the reason its last run failed when known, and a stop button. A "Stop all" button SHALL appear when the service has two or more tasks. Stopping a call cycle SHALL hang up its ringing call.

#### Scenario: Stopping one task

- **WHEN** the user clicks a task's stop button
- **THEN** the task ends and leaves the list

#### Scenario: Last run failed

- **WHEN** a task's last run found no compose box
- **THEN** its row shows "Chat input not found — open a conversation"

#### Scenario: Stop all

- **WHEN** the service has three running tasks and the user clicks "Stop all"
- **THEN** all three end, and any armed auto-stop for the service is cancelled

### Requirement: Tasks run in the background

The app SHALL keep a service's tasks running while its page reloads, while the panel is closed, while another service is active, and while the window is in the background, and SHALL never unload (hibernate) a service that has scheduled or running automation. When a task finds the service's page not loaded, the app SHALL load the service in the background and keep the task waiting rather than ending it.

#### Scenario: Panel closed

- **WHEN** the user closes the panel and switches to another service
- **THEN** the tasks keep firing on schedule

#### Scenario: Page missing at fire time

- **WHEN** an interval, emoji, list or call-cycle task fires while the service's page is not loaded
- **THEN** the service is loaded in the background and the task carries on with its next run

### Requirement: Disabling or removing a service ends its automation

The app SHALL end every task and the auto-stop of a service as soon as the service is disabled or removed, and SHALL ask for confirmation before disabling a service that has automation running. Re-enabling the service SHALL NOT restart the automation. Removing a service SHALL also forget its remembered panel settings.

#### Scenario: Disabling with automation running

- **WHEN** the user unticks "Enabled" for a service that has running tasks
- **THEN** a "Disable <name>?" confirmation explains that all of its automation stops and won't restart
- **AND** confirming disables the service and ends its tasks and auto-stop

#### Scenario: Removing a service

- **WHEN** a service with scheduled tasks is removed
- **THEN** its tasks end immediately and are not restored on the next launch

### Requirement: Auto-stop

The app SHALL let the user arm one auto-stop per service, for a whole number of minutes from 1 to 1440 (default 30), that clears every task of that service when it runs out and keeps counting while the panel is closed. While armed the panel SHALL show "Clearing in" with a countdown and a Cancel button. Ending all of a service's tasks at once (Stop all, disabling or removing it) SHALL also cancel its auto-stop.

#### Scenario: Auto-stop fires

- **WHEN** an auto-stop armed for 30 minutes runs out
- **THEN** every task of that service ends and the panel reports "Auto-stop reached — all automations cleared"

#### Scenario: Out-of-range duration

- **WHEN** the user sets an auto-stop of 0 or 2000 minutes
- **THEN** it is not armed and the panel shows "Minutes must be between 1 and 1440"

#### Scenario: Stop all cancels the auto-stop

- **WHEN** the user clicks "Stop all" while an auto-stop is armed
- **THEN** the auto-stop countdown is removed as well

#### Scenario: Cancelling

- **WHEN** the user clicks Cancel on an armed auto-stop
- **THEN** the countdown is removed and the tasks keep running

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

### Requirement: Remembered panel settings per account

The app SHALL remember, separately for each service and across restarts, the panel's last tab, time, minimum and maximum seconds, emoji (up to 100 characters, the same limit an emoji burst accepts), max repeat, wait-to-ring seconds, chosen list and auto-stop minutes, saving shortly after each change and when the panel closes, and SHALL reopen the panel with them. The message text SHALL never be remembered, and a remembered list that was deleted SHALL leave no list chosen.

#### Scenario: Reopening the panel

- **WHEN** the user sets the Interval tab to 10–20 seconds, closes the panel and later reopens it on the same service
- **THEN** the panel opens on the Interval tab with 10 and 20 seconds, and an empty message field

#### Scenario: Long emoji is remembered

- **WHEN** the user enters an emoji of 33 to 100 characters (for example three family emojis) on the Emoji tab, closes the panel and reopens it on the same service
- **THEN** the emoji field shows that emoji, not ❤️

#### Scenario: No remembered settings

- **WHEN** the panel opens on a service with no remembered settings
- **THEN** it shows "Send now", time 00:00, 30–120 seconds, ❤️, max repeat 5, ring 30 seconds and auto-stop 30 minutes

#### Scenario: Different accounts

- **WHEN** the user opens the panel on a second Messenger service
- **THEN** it shows that service's own remembered settings, not the first one's

#### Scenario: Typing before settings load

- **WHEN** the user edits the form before the remembered settings have loaded
- **THEN** the edits are kept and saved instead of being overwritten

### Requirement: Only the app can change saved message lists

The app SHALL add, edit or remove saved message lists only on a request from its own page. A request from any other page SHALL fail and leave the stored lists unchanged.

#### Scenario: Change from another page

- **WHEN** a page other than the app asks to add, edit or remove a saved message list
- **THEN** the request fails and the stored lists are unchanged

#### Scenario: Change from the app

- **WHEN** the app's own page adds, edits or removes a saved message list
- **THEN** the change is saved and the updated lists are returned
