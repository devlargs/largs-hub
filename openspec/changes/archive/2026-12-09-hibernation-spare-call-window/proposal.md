# Proposal

## Why

With "Hibernate inactive services" on, a Messenger (or Facebook) service can be unloaded in the middle of a call (issue #183). The sweep only asks whether the service's own page is audible, but a call runs in a separate call window with its own page, so its audio never counts. Unloading the service closes that call window and ends the call, although the README says a service playing audio is never unloaded.

## What Changes

- A service with an open in-app call window counts as busy, the same as one playing audio, and is not hibernated.
- Once the call window closes, a service already idle past the threshold is unloaded at the next check, like any other finished work.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `service-hibernation`: "Busy services are spared" adds an open call window to the busy conditions.

## Impact

- `electron/hibernationPolicy.ts` (`HibernationCandidate` gains `hasCallWindow`), `electron/serviceViews/hibernation.ts` (fills it), `electron/serviceViews/callWindow.ts` (new `hasOpenCallWindow(serviceId)`).
- `test/hibernationPolicy.test.ts` gains a call-window case.
- Windows and macOS alike: the sweep, policy and call window have no platform branch.
