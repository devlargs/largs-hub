# Proposal

## Why

"Send now" in the automation panel reports "Service is not loaded" for every failed send other than a missing compose box or send button (issue #180). When the page is loaded but the injected send script throws or the page is mid-navigation, that message points the user at the wrong cause; the handler has already confirmed the service view exists before it injects.

## What Changes

- When the send script can't run in the page, "Send now" reports "Could not run in the page", the wording the running-task list already uses for the same result.
- "Service is not loaded" stays for the case where the service's page really is gone.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `messaging-automation`: "Sending a message" gains a scenario for a send script that can't run in a loaded page.

## Impact

- `electron/messengerAutomation/index.ts` (the `sendChatMessage` branch of `messenger-automation-start`) and a new pure helper `electron/messengerAutomation/sendNowResult.ts`.
- New test `test/sendNowResult.test.ts`.
- Both Windows and macOS: main-process code and page scripts with no platform branch.
