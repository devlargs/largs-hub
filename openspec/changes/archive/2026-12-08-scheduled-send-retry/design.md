# Design

## Retry loop

`startSendChat` keeps one closure per task with the originally scheduled moment. Each attempt injects the send script, then asks the pure `nextScheduledStep(result, scheduledAt, now)`:

- `"sent"` → done: remove the task.
- anything else, within `MISSED_GRACE_MS` (1 hour) of `scheduledAt` → retry after `SCHEDULED_RETRY_MS` (15 s). The result is stored in `lastResult` so the panel shows it; a `null` result (no view) goes through `handleMissingView` first, which wakes the view and stores "Waiting for the service to load", or ends the task if the service is gone or disabled.
- past the grace → give up: `nextFireAt = null`, `lastResult = "not-sent"`, the task stays listed until stopped.

The countdown shows the next attempt while retrying.

## Overdue sweep

`sweepOverdue` relaunches a `sendChat` task whose timer drifted. A task that has already fired once (it has a `lastResult`) is retrying on a 15 s timer that fires late at worst, and relaunching it would restart its grace window, so the sweep skips it.

## Why one hour, and why keep retrying on "no-input"

Restore already treats a scheduled message up to one hour late as still worth sending, so the same bound applies here. "Chat input not found" is fixed by the user opening a conversation, which the panel now tells them to do; retrying lets the message go out as soon as they do, and Stop cancels it.
