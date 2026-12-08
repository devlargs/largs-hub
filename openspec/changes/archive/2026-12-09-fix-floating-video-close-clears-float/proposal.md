# Proposal

## Why

Closing the floating YouTube player with its X button pauses the video, but the app keeps treating YouTube as floating (issue #184). The page script only reports the player closing when the video is still playing ("back to tab"), so after X nothing clears the float. While it lasts, the YouTube service is never hibernated and its background throttling stays off, so a paused, hidden page keeps running at full pace until the user opens YouTube again, locks the workspace or the view is destroyed.

## What Changes

- The page script reports every close of the floating player: "back to tab" (video still playing) as before, and the close button (video paused or ended) with a separate report.
- On the close-button report the app clears the floating state only: YouTube gets background throttling back and can be hibernated like any idle service. It does not switch services or bring the window forward.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `floating-video`: "Closing the floating player" adds that closing ends the float, so the service is throttled and hibernatable again.

## Impact

- `electron/serviceViews/floatingVideoScript.ts` (close report, `isPlayerClosedMessage`), `electron/serviceViews/floatingVideo.ts` (console listener clears the float on it).
- `test/floatingVideoScript.test.ts` and its snapshot.
- Windows and macOS alike: the floating player is Chromium's Picture-in-Picture window on both, and no code here branches on platform.
