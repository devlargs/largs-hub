# Proposal

## Why

While the workspace is locked, services' desktop notifications still pop up, only without a sound. They show message senders and text to anyone at the computer, which is what the lock is there to prevent.

## What Changes

- While the workspace is locked (master password or remote lock), no service shows a desktop notification, whatever its Notifications switch says.
- Notifications that arrive while locked are dropped, not queued. Notifications work again right after unlocking, without reloading any page.
- A service page still sees its notification permission as granted while locked, so sites don't show "turn on notifications" prompts or give up on notifications until a reload.
- Unread counts (sidebar, taskbar/Dock, tray) keep updating while locked, so nothing missed goes unseen after unlocking.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `workspace-lock`: "Services are hidden and silent while locked" also withholds notifications; "Floating video plays on through the lock" no longer says that service's notifications are merely silent; new requirement for no notifications while locked.
- `notification-badges`: "Sound switch and lock silence a service" no longer describes silent notifications while locked.

## Impact

- `electron/servicePermissions.ts`, `electron/quietNotifications.ts`, `electron/serviceViews/create.ts` and a new `electron/serviceViews/permissions.ts`.
- README, website, CHANGELOG.
- Windows and macOS alike: the decision is made in shared code before anything reaches Windows toasts or macOS Notification Center.
