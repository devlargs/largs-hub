# Design

## Context

`notificationCounts.ts` keeps one stored count per service; the taskbar / Dock total and the tray add them all up. `showsBadge` is only consulted when a new reading arrives, so a switch flipped between readings (or on a hibernated view, which never reads) leaves the old count in the totals. See proposal.md.

## Goals / Non-Goals

**Goals:** Notifications off drops the count immediately, from the same toggle both the IPC handler and the context menu use.

**Non-Goals:** making the totals filter by the switch on every render, or changing what a cloud-synced workspace change does (it doesn't clear hidden services' counts either today).

## Decisions

- Mirror `toggleHidden`: after the patch, if the service's `notificationsEnabled` is now `false`, call `clearNotificationCount(serviceId)`. That also sends the sidebar a 0 and resets the decrease debounce. Alternative (filter in `totalCount()` and the tray via a `showsBadge` check) touches three render paths for the same result.

## Risks / Trade-offs

- [Turning Notifications back on for a hibernated service shows no count until it is reopened] → Same as unhiding; the sidebar already hid that count while it was off.
