# Proposal

> **Status: parked.** Saved to revisit later: the spec below records how spell-check works today. Whether to change it (other languages, a setting) is still open.

## Why

Spell-check was left out of the baseline specs because no capability clearly owned it. It differs by platform: Windows checks against English (US) only, and macOS uses the system spellchecker with whatever languages the user set up in macOS. Users on Windows who write in another language get every word underlined, and nothing in the app lets them change it.

## What Changes

- Record today's spell-check behaviour in `page-tools`, next to the existing "Spelling suggestions in the menu" requirement (the delta in this change).
- To decide later: whether to add a spell-check language setting on Windows (Electron supports several dictionaries at once), a switch to turn spell-check off, or neither.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `page-tools`: adds the spell-check language behaviour per platform.

## Impact

- Main: service-view creation (dictionary languages) and, if a setting is added, the settings store and its IPC.
- Renderer: a Settings control, if a setting is added.
- Windows and macOS differ here by design: Electron only lets the app choose dictionaries on Windows and Linux; macOS always uses the system spellchecker.
