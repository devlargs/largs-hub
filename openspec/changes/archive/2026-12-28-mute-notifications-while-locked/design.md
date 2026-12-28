# Design

## Context

Service pages are the only source of native notifications in the app. For every web notification, Electron (45, `PlatformNotificationService::DisplayNotification` → `WebNotificationAllowed`) asks the session's permission _request_ handler right before showing it. What a page reads as `Notification.permission` comes from the permission _check_ handler. Electron doesn't support service worker (persistent) notifications.

The app starts locked when a master password is set, so services often load while locked.

## Goals / Non-Goals

**Goals:** show no service notification while locked, for either lock; resume on unlock without a reload.

**Non-Goals:** replaying missed notifications; removing notifications already on screen or in the system's list when the lock starts; changing unread counts or the Windows taskbar flash.

## Decisions

- **Refuse in the request handler only.** It is asked per notification, in the main process, so it covers iframes, call windows and scripts that ran before our injected one. Refusing in the check handler too was rejected: a page loaded while locked would see "denied", and many sites remember that until they reload.
- **Answer `requestPermission()` in the page when it's already granted.** That call reaches the same request handler and can't be told apart from a notification being shown, so a page asking while locked would hear "denied". The existing wrapper (`quietNotifications.ts`) resolves "granted" itself when the permission is already granted, and otherwise asks as before.
- **Read the lock from `viewState.viewsSuppressed`,** which follows the effective lock and already drives sound and visibility.
- **Move the two handlers to `serviceViews/permissions.ts`** so the wiring can be tested with a fake session.

## Risks / Trade-offs

- [A page calls `requestPermission()` while locked before our script is installed at dom-ready] → it hears "denied" once, though `Notification.permission` still reads "granted"; a reload fixes a site that remembers it.
- [A future Electron stops asking the request handler per notification] → notifications would show again while locked, silently as before; the silent flag stays in place as a fallback.
