# Proposal

## Why

Issue #169: seven IPC handlers change stored data without checking that the call came from the app's own page, while the other service handlers (`add-service`, `remove-service`, `update-service`, `unhide-service`) already refuse other senders (issue #112). Only the UI view has the preload today, so this closes a missing second line of defence rather than a known exploit.

## What Changes

- Reordering services, and the mute, enabled and notifications toggles, refuse calls that don't come from the app's own page and return the stored service list unchanged.
- Adding, editing and removing saved message lists refuse calls that don't come from the app's own page, return a failure, and leave the stored lists unchanged.
- No change for calls from the app itself.

## Capabilities

### New Capabilities

### Modified Capabilities

- `service-management`: adds a requirement that only the app's own page can change the stored service list (add, edit, remove, reorder, mute, enable/disable, notifications, unhide).
- `messaging-automation`: adds a requirement that only the app's own page can add, edit or remove saved message lists.

## Impact

- `electron/ipc/services.ts`, `electron/ipc/listGroups.ts` (main process, shared by Windows and macOS).
- New Vitest suites driving the handlers through a fake `ipcMain`.
- No preload, renderer or payload type changes.
