# Proposal

## Why

With "Blur when inactive" on, the active service is blurred when the window loses focus, but the blur is an element injected into the page, so a reload or navigation while the window is still unfocused drops it and the new page shows unblurred (issue #186). The privacy cover is already re-applied after every load; the blur is not.

## What Changes

- After every page load, a service view that is the active service, has Blur when inactive on, and sits in an unfocused window gets the blur re-applied, the same way the privacy cover is.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `privacy-controls`: "Blur when inactive" gains a requirement that keeps the blur through reloads and navigations while the window is unfocused.

## Impact

- `electron/serviceViews/create.ts` (the per-load `dom-ready` handler), a new pure `electron/serviceViews/blurPolicy.ts` with `test/blurPolicy.test.ts`.
- Windows and macOS alike: window focus/blur handling and the injected overlay are the same on both.
