# Design

## Keep the task instead of a one-shot event

An event sent at launch can't reach a panel that isn't mounted, and storing a pending notice would need a second store and a "seen" flag. The task list is already stored, synced to the panel on mount (`messenger-automation-list`) and pushed on every change, so the missed task goes back into it as a dormant entry: same id, spec and fire count, `nextFireAt: null`, `lastResult: "missed-while-closed"`, no timer. `pushUpdate()` then stores it, and the panel shows it with the label the next time it is opened, however late.

This is the same shape a scheduled message takes when it is given up on after an hour of retries (issue #177), so the existing row, Stop button and persistence handle it unchanged.

## Restore of a dormant task

`planTaskRestore` already returns `drop` for a `sendChat` with `nextFireAt === null`. Its reason is now the task's own `lastResult` when it has one (keeping "not-sent" as "not-sent"), else `missed-while-closed`. `restorePersistedTasks` re-adds every `drop` as a dormant task (`holdTask` in `lifecycle.ts`) instead of discarding it.

## Dormant tasks are not running automation

`hasAutomationForService` / `hasAnyAutomation` gate hibernation, background throttling and the disable confirmation. A dormant scheduled message never fires, so counting it would keep a view awake forever over a notice. A pure `isDormantTask` (`sendChat` with `nextFireAt === null`) in `automationRestore.ts` excludes it. A retrying `sendChat` always has a `nextFireAt`, so it still counts.

## Panel

The row shows the label in the existing reason line and, for a dormant task, the button reads "Dismiss" instead of "Stop" (same `stop` IPC). `missedMessage`, `onMissed` and the `messenger-automation-missed` channel go away.
