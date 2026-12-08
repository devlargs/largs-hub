# Proposal

## Why

A "Send at a time" message is removed from the running list the moment its time comes, whether or not it was sent (issue #177). With no page loaded, no conversation open or no send button found, the message is lost and the panel says nothing. The repeating tasks already wait for a missing page, load it in the background and show the reason; the one-time scheduled send does none of that.

## What Changes

- The scheduled send checks the send script's result. Only `"sent"` removes the task.
- Any other result keeps the task listed, shows why (the existing labels, e.g. "Chat input not found — open a conversation"), and tries again every 15 seconds.
- A missing page goes through the same `handleMissingView` path as the repeating tasks: the view is loaded in the background and the panel shows "Waiting for the service to load". A removed or disabled service still ends the task.
- Retrying stops one hour after the scheduled time (the same grace as a message missed while the app was closed). The task then stays listed, without a countdown, as "Not sent — couldn't be sent within an hour of its time" until the user stops it.
- The panel now shows the "Waiting for the service to load" reason, which it previously had no label for.
- The retry decision is a pure function (`electron/messengerAutomation/scheduledSend.ts`) with tests.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `messaging-automation`: "Scheduled message" removes the task only once it was sent, and retries with a visible reason otherwise.

## Impact

- `electron/messengerAutomation/tasks.ts`, `restore.ts`, new `scheduledSend.ts`, `src/lib/automationForm.ts`, `test/scheduledSend.test.ts`, `test/automationForm.test.ts`.
- Main-process scheduler and renderer labels only, no platform branch: the same on Windows and macOS.
