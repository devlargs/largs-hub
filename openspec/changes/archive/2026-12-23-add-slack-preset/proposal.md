# Proposal

## Why

Slack was dropped from the add-service presets in an earlier change, so adding it now means opening Custom and typing the address. Slack is one of the most common apps people keep in a workspace browser, and the app already has everything Slack needs (its icon, call permissions, auth-domain allowlist, title-count badges). Putting it back in the grid saves that step.

## What Changes

- Add a **Slack** preset (`https://app.slack.com`, built-in `slack.png` icon) to the add-service grid, sorted alphabetically with the others.
- Update the README and website preset lists to name Slack.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `service-management`: the "Preset grid" requirement's list of presets gains Slack.

## Impact

- `src/lib/serviceDraft.ts` (`POPULAR_SERVICES`), `test/serviceDraft.test.ts`.
- `README.md`, `website/index.html`, `CHANGELOG.md`.
- No main-process, IPC, or storage changes. Behaves the same on Windows and macOS (renderer-only data).
