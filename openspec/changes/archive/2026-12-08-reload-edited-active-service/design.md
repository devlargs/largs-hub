# Design

## Context

`clear-service-data` in `electron/ipc/services.ts` already solves the same problem: it notes whether the service was active, destroys the view, then sends `context-menu-action` `{ action: "show-service" }` to the UI view. The renderer (`useServiceEvents.ts`) handles that by marking it active and calling `showService`, which recreates the view at the stored (new) URL.

## Decisions

- **Reuse the `show-service` action** in `update-service`: record `wasActive = getActiveServiceId() === updated.id` before `destroyServiceView`, and send the action afterwards when it was. No new IPC, and the renderer stays the one that decides what's on screen.
- Only a changed URL triggers it; other edits don't touch the view.

## Risks / Trade-offs

- [The edit modal is still open when the action arrives] → `showService` creates the view while the UI layer is held; `setActiveViewVisible` keeps it hidden until the modal releases the layer, the same as for any service shown under a modal.
