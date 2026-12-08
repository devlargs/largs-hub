# Design

## Context

`isFromApp(event)` (`electron/appOrigin.ts`) compares the sender frame's URL with the UI view's entry URL. Handlers in `electron/ipc/services.ts` that already use it return the current service list when it fails.

## Goals / Non-Goals

**Goals:** the seven handlers named in issue #169 check the sender first, before reading or writing the store.

**Non-Goals:** read-only handlers (`get-services`, `get-list-groups`); `show-service`, which only records the last active service as a side effect of switching views; changing the check itself.

## Decisions

- **Same refusal shape as the neighbours.** Service handlers return `store.get("services")`, so the renderer's state stays correct. List-group handlers return `{ ok: false, error, groups }` with the current lists, matching their validation failures. Alternative: throwing — rejected, the renderer doesn't expect rejections from these calls.
- **Tests drive the real handlers** through a fake `ipcMain` and store with `isFromApp` mocked, as `test/securityIpc.test.ts` does.

## Risks / Trade-offs

- [A legitimate caller outside the UI view would now be refused] → only the renderer calls these channels; main uses `toggleMute` etc. directly for the context menu.
