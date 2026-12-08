# Design

## Context

`shouldHibernate` (`electron/hibernationPolicy.ts`) is pure and decides from a `HibernationCandidate` that `sweepHibernation` (`electron/serviceViews/hibernation.ts`) fills in. Call windows are tracked per session partition in `callWindows` inside `electron/serviceViews/callWindow.ts`.

## Goals / Non-Goals

**Goals:** an open call window keeps its service loaded.

**Non-Goals:** checking whether the call window is audible. A call can be silent (muted, on hold, ringing) and still be live; the window being open is the signal.

## Decisions

- Add `hasCallWindow: boolean` to `HibernationCandidate` as another busy condition, rather than OR-ing it into `audible`, so the policy and its tests name the reason.
- Expose `hasOpenCallWindow(serviceId)` from `callWindow.ts` (map lookup by `partitionFor(serviceId)`, ignoring destroyed windows), the same lookup `closeCallWindowForTeardown` uses.

## Risks / Trade-offs

- [A call window left open forever keeps the service loaded] → Intended: that is a call the user can see, and closing it makes the service eligible at the next check.
