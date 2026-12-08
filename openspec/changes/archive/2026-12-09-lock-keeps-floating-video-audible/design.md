# Design

## Context

`setViewsSuppressed(true)` (serviceViews/visibility.ts) runs on every lock flip: it ends every float, then re-applies sound to all views. `applyServiceSound` (sound.ts) uses one flag, `isSoundSilenced(service, locked)`, both to mute page audio and to make native notifications silent, so locking mutes every view.

## Goals / Non-Goals

**Goals:** keep the floated YouTube view's page audio on for the lock's duration; keep everything else silent.

**Non-Goals:** keeping the floating player visible while locked; unmuting a YouTube view that wasn't floating; changing notification silence.

## Decisions

- **Remember the floats at the moment of locking.** `setViewsSuppressed(true)` copies the floating service ids into a `playingThroughLock` set in `state.ts` before `exitAllFloatingVideos()` drops them; unlock clears it; destroying a view forgets its id. Add rather than replace, so a repeated lock call can't clear it. Alternative (keep every YouTube view unmuted while locked) was rejected: a video that wasn't playing in the background would start being heard from a page nobody can see.
- **Split the pure rule in two.** `isSoundSilenced(s, locked)` stays the notification rule (locked or Sound off). A new `isPageAudioMuted(s, locked, playsThroughLock)` mutes page audio when Sound is off, or when locked unless the service plays through the lock. `applyServiceSound` and the creation-time mute use the audio rule; the notification script keeps the old one.
- **No pause/resume handling.** The exit-float script doesn't pause the video; leaving the view unmuted also keeps it audible, so hibernation's `isCurrentlyAudible()` check spares it.

## Risks / Trade-offs

- [YouTube autoplays the next video behind the lock] → acceptable; it's what the page would do anyway, and unlocking lets the user stop it.
- [Background throttling comes back on after the float ends] → audible pages are not throttled hard by Chromium, so playback continues.
