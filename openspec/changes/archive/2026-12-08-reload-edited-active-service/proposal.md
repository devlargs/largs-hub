# Proposal

## Why

Editing the URL of the service that is on screen leaves the content area blank (issue #172). `update-service` destroys the view so it reloads at the new address, and `destroyServiceView` clears main's active service, but nothing shows the service again: the sidebar still highlights it and the area stays empty until it's clicked.

## What Changes

- Saving a new address for the service on screen reloads it at the new address and keeps it on screen, the way **Clear data and sign out** already reopens the active service after tearing its view down.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `service-management`: "Edit a service" gains a scenario for changing the on-screen service's address.

## Impact

- `electron/ipc/services.ts` (`update-service`).
- `test/servicesIpcSender.test.ts`.
- Both Windows and macOS: the code path is shared and has no platform branch.
