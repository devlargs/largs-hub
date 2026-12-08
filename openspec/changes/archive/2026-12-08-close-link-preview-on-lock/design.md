# Design

## Context

`setViewsSuppressed(true)` in `electron/serviceViews/visibility.ts` is the one place every lock reason ends up (`onLockedChanged` in `main.ts`). It closes floating videos and hides the active view. `closeLinkPreview()` lives in `electron/window/linkPreview.ts`, which serviceViews can't import without reaching into window/.

## Decisions

- **Close the preview inside `setViewsSuppressed(true)`**, through a `closeLinkPreview` dep injected by `main.ts` next to the existing `openLinkPreview`. Keeps "what disappears on lock" in one function and makes it testable with the existing fakes. Closing (not hiding) matches the floating player and wipes the preview's in-memory session; the React chrome closes on the `link-preview-closed` event `closeLinkPreview` already sends.
- Unlocking does not reopen it.

## Risks / Trade-offs

- [A preview the user meant to keep reading is lost on lock] → Accepted; it's a one-click reopen from the link, and nothing may show above the lock screen.
