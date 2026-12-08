# Proposal

## Why

Turning a service's Notifications switch off hides its count in the sidebar, but the count it last reported stays in the taskbar overlay (Windows), the Dock badge (macOS) and the tray icon, tooltip and menu (issue #185). A hibernated service never reports again, so its stale count stays in those totals until it is reopened. Hiding a service already drops its count straight away.

## What Changes

- Turning Notifications off drops the service's stored count at once, so the taskbar / Dock badge and the tray stop including it, the same way hiding does.
- Turning Notifications back on needs nothing: the service's next reading reports the count again (for a hibernated service, when it is reopened).

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `notification-badges`: "Which services are counted" now drops a service's count immediately when its Notifications switch goes off, instead of waiting for the next readings.

## Impact

- `electron/ipc/serviceToggles.ts` (`toggleNotifications`), used by both the IPC handler (`electron/ipc/services.ts`) and the native context menu.
- New `test/serviceToggles.test.ts`.
- Windows and macOS alike: the stored count feeds the taskbar overlay on Windows, the Dock badge on macOS and the tray on both.
