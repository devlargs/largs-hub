# Proposal

## Why

When the app starts and finds a "Send at a time" message whose time passed more than an hour ago while it was closed, it doesn't send it, which is right, but the user never finds out (issue #178). The task is removed from storage at launch and a one-off "missed" event goes to the renderer, where only an open automation panel listens. At launch no panel is open, so the event is lost and the panel later shows an empty list with no explanation. The code comments already say the task is kept listed with a reason. The code doesn't do that.

## What Changes

- A scheduled message missed by more than an hour while the app was closed stays in the service's task list, without a countdown and never sent, labelled "Missed while the app was closed — not sent", until the user dismisses it with the row's Stop button (or Stop all / auto-stop / disabling or removing the service).
- It stays stored, so it is still listed after another restart until it is dismissed. A message already given up on as "Not sent" (issue #177) keeps that label across restarts instead of being dropped.
- A dismissed-only task (a scheduled message that will never fire) no longer counts as running automation: it doesn't keep the service from hibernating, doesn't stop background throttling and doesn't trigger the "Disable <name>?" confirmation.
- The one-shot `messenger-automation-missed` event, its preload/`ElectronAPI` method `onMissed` and the panel listener are removed, since the list now carries the explanation.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `messaging-automation`: "Restoring tasks after a restart" keeps a long-missed scheduled message listed with a reason instead of dropping it.

## Impact

- `electron/automationRestore.ts`, `electron/messengerAutomation/restore.ts`, `lifecycle.ts`, `index.ts`, `electron/preload.ts`, `src/types.ts`, `src/components/messenger-automation/hooks.ts`, `RunningTasks.tsx`, `src/lib/automationForm.ts`, tests.
- Main-process restore and renderer labels only, no platform branch: identical on Windows and macOS.
