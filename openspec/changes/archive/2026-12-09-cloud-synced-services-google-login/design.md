## Context

`add-service` (`electron/ipc/services.ts`) awaits `seedGoogleLogin(id)` before `store.set("services", …)`, so the view can't load ahead of the login. `applyCloudWorkspace` (`electron/cloudApply.ts`) writes every changed synced key to the store, then `reconcileServiceViews` wakes views for services new to this computer. It never seeds.

## Goals / Non-Goals

**Goals:** a synced new service gets the same Google login a locally added one would, before anything can load its view.
**Non-Goals:** syncing `lastGoogleSignInServiceId` (it stays this computer's own); seeding services that already existed here.

## Decisions

- **Seed in `applyCloudWorkspace`, before the store write.** New ids are those in `workspace.services` but not in the store's `services` read at the start. Seeding first means the renderer and `wakeServiceView` can't see the service until its partition has the cookies, matching `add-service`. `copyGoogleLogin` picks its source from the store's current list, which at that moment is this computer's existing services — the only ones that can hold a login here.
- **Sequential, best-effort.** `seedGoogleLogin` already swallows failures (the service then starts signed out). Seeding one at a time keeps cookie writes simple; a sync rarely brings more than a few services.
- **Test by driving `applyCloudWorkspace` with mocked Electron modules**, asserting that `seedGoogleLogin` runs for new ids only and before `services` is written.

## Risks / Trade-offs

- Applying a workspace waits for the cookie copy → a few ms per new service; acceptable, and the same cost `add-service` pays.
- Not verifiable without two computers and a real Google login: that the copied cookies sign the synced service in. The copying itself is the same code path `add-service` already uses.
