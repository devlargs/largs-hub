# Proposal

## Why

A Slack service never shows an unread badge. The app counts Slack only from a "(N)" at the start of the page title, and Slack doesn't write one: its title reads "Ella (DM) - Workspace - 2 new items - Slack", and that number covers only the conversation that is open. A direct message from anyone else leaves the sidebar, taskbar/Dock and tray without a count.

## What Changes

- Add a Slack badge adapter that sums the unread badges Slack draws in its own sidebar (channels, direct messages, Threads).
- Use the badges on Slack's left rail (Home, DMs, Activity) when the channel list isn't on the page, and the DMs badge as a floor when unread direct messages are scrolled out of the rendered list.
- Leave out channels that are only bold (unread without a mention), as Slack's own badge does by default, and the draft count.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `notification-badges`: adds a Slack-specific page count, alongside the Messenger and WhatsApp ones.

## Impact

- New `electron/badge-adapters/slack.ts`, registered in `electron/badge-adapters/index.ts`; tests in `test/slackBadge.test.ts`.
- `README.md`, `CHANGELOG.md`.
- Page script only, so Windows and macOS behave the same. No IPC, storage or new permissions.
- It depends on Slack's markup. If Slack renames these elements the count falls back to 0, as today.
