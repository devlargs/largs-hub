# Proposal

## Why

Locking the workspace while a YouTube video plays in the floating player closes the player (right: it would show over the lock screen) but also mutes the YouTube service with every other service, so the video goes silent until unlock (issue #201). Someone listening to a video expects it to keep playing when the app locks, the way a music player does.

## What Changes

- When the workspace locks (password lock or remote lock), a YouTube service whose video was floating at that moment keeps its page audio for as long as the lock lasts, unless its own Sound switch is off. The floating player still closes and the video stays in the hidden YouTube page.
- Every other service stays muted while locked, and every service's native notifications, the floated YouTube one included, stay silent while locked.
- Unlocking restores each service's own Sound setting, as today.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `workspace-lock`: "Services are hidden and silent while locked" gains the exception for the video that was floating; "Floating video player closes on lock" says the video keeps playing and is heard.
- `floating-video`: "Locking closes the floating player" says the video keeps playing in the YouTube page and stays audible while locked.

## Impact

- `electron/serviceViews/visibility.ts` (lock/unlock), `sound.ts`, `state.ts`, `create.ts`, `electron/serviceFlags.ts` (pure mute rule).
- Tests: `test/serviceFlags.test.ts`, `test/serviceViewVisibility.test.ts`.
- README (floating player and lock sections), website if it describes the lock muting, CHANGELOG.
- Windows and macOS alike: the floating player and the lock/mute path are shared code.
