# Proposal

## Why

Unread counts are read from the first number in brackets anywhere in a service's page title (issue #170). A title with a bracketed number that isn't a count, such as a YouTube video "Song (2019) - YouTube", gets a "99+" badge and adds 2019 to the taskbar/Dock and tray totals.

## What Changes

- A page title only counts as unread when it starts with the number in brackets ("(3) Inbox", "(12) Messenger"). Bracketed numbers elsewhere in the title are ignored.
- Gmail keeps its own title format ("Inbox (3) - name@gmail.com - Gmail") as a Gmail-only title rule, so its title fallback (when the server feed is unavailable) still works.
- Both the instant title read and the page poll use the same rule.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `notification-badges`: "Title-based unread counts" changes from "a number in parentheses anywhere in the title" to "a leading number in parentheses", with a Gmail-specific title format.

## Impact

- `electron/badge-adapters/index.ts` (title pattern, poll script), `electron/badge-adapters/types.ts` (optional per-adapter title pattern), `electron/badge-adapters/gmail.ts`.
- `test/badgeAdapters.test.ts`.
- Both Windows and macOS: the taskbar overlay, Dock badge and tray totals all come from the same count.
