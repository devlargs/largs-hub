# Design

## Context

`buildFloatVideoScript` listens for `leavepictureinpicture` in an isolated world and, 300 ms later, logs the per-float token with `console.debug` only when the video is still playing. `floatingVideo.ts` listens to the view's console and, on that exact token, clears the float and switches to YouTube. The close button pauses the video, so it produces no report and `floatingVideos` keeps the entry, which `hibernationPolicy` and `automationThrottling` treat as busy.

## Decisions

- **Report the close too, with a distinct line.** After the settle delay the script logs `TOKEN` when the video is playing and `TOKEN + ":closed"` otherwise. The suffix keeps one random token per float (the page can't read it from the isolated world) and keeps `isBackToTabMessage` an exact match, so a close never reads as back to tab.
- **Close clears the float only.** `isPlayerClosedMessage(message, token)` matches the close line exactly; the listener then calls `clearFloat`, which removes the entry and reapplies throttling. No window or service switch.
- **Other paths unchanged.** When the app itself closes the player (returning to YouTube, lock), `unfloatVideo` clears the entry first, so the later report carries a token no longer current and is ignored by both matchers.

## Risks

- A page that pauses its own video during the 300 ms window would read as a close rather than back to tab; that was already the case before (no report), and now at least the float is cleared.
