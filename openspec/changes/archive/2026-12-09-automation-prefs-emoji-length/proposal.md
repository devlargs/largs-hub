## Why

The automation panel's saved settings keep an emoji only up to 32 characters, while an emoji burst accepts up to 100 (issue #202). A longer emoji (a few family or skin-tone emojis) is silently dropped and the panel reopens with ❤️, locally and on other computers through sync.

## What Changes

- The panel's remembered settings keep the emoji up to 100 characters, the same limit the burst and the recent-emoji list use.
- One shared emoji length constant replaces the three separate limits (saved settings, burst validation, recent emojis).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `messaging-automation`: "Remembered panel settings per account" keeps the emoji up to 100 characters instead of 32.

## Impact

- `electron/shared/automationTask.ts` (new `MAX_EMOJI_LENGTH`), `electron/automationPrefs.ts`, `electron/recentEmojis.ts`, `electron/messengerAutomation/validation.ts`
- `test/automationPrefs.test.ts`
- CHANGELOG. Synced panel settings go through the same sanitiser, so they follow automatically. Platform-independent (Windows and macOS alike).
