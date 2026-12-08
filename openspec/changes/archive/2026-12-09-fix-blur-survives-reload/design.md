# Design

## Context

`handleWindowBlur` and `showService` (`visibility.ts`) inject the blur overlay; nothing does on a page load, while `create.ts` re-applies the privacy cover from a `dom-ready` handler. See proposal.md.

## Goals / Non-Goals

**Goals:** the active, unfocused, blur-enabled view is blurred again after every load.

**Non-Goals:** re-blurring hidden (non-active) views on load: they are not on screen, and `showService` sets the blur when one comes back.

## Decisions

- A pure `shouldBlurOnLoad({ serviceId, activeServiceId, windowFocused, blurWhenInactive })` in `blurPolicy.ts`, tested in isolation, called from the existing privacy `dom-ready` handler with `viewState` and `isBlurWhenInactive` (read from the store, so a switch flipped after creation is honoured).
- Nothing to remove on load: a new document has no overlay to begin with.

## Risks / Trade-offs

- [`dom-ready` fires after the first paint, so the new page can show for a moment before the blur lands] → Same window the privacy cover already has; acceptable.
