# Design

## Context

`automationPlatformFor(url)` in `electron/shared/automationPlatform.ts` is the single check both main and renderer use. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** exact-domain match for Messenger, same shape as the WhatsApp check.

**Non-Goals:** supporting `facebook.com/messages` as Messenger (it was never matched before either).

## Decisions

- Match `host === "messenger.com" || host.endsWith(".messenger.com")`, the same rule the Messenger badge adapter uses. Alternative (a shared `isHostOrSubdomain` helper) is unnecessary for two lines.

## Risks / Trade-offs

- [A user relied on a non-messenger.com host getting automation] → Unlikely and unsafe by design; the page scripts only target Messenger's DOM.
