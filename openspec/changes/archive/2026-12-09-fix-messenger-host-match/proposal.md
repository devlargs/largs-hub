# Proposal

## Why

Messenger automation is offered to any service whose host merely contains the word "messenger" (issue #182), so a custom service such as `notmessenger.example.com` gets the automation panel and scheduled tasks inject Messenger's typing, sending and calling scripts into an unrelated site. WhatsApp detection next to it already rejects lookalikes.

## What Changes

- Treat a service as Messenger only when its host is `messenger.com` or a subdomain of it (e.g. `www.messenger.com`), matching how WhatsApp is detected and how the Messenger badge adapter already matches.
- Lookalike hosts (`notmessenger.example.com`, `messenger.example.org`, `messenger.com.example.org`) no longer get the Automation button, the panel, or accepted tasks.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `messaging-automation`: the "Automation panel availability" requirement narrows the Messenger match from "any host containing messenger" to `messenger.com` and its subdomains.

## Impact

- `electron/shared/automationPlatform.ts` (`automationPlatformFor`), used by the renderer (`src/lib/appActions.ts`, `src/hooks/useAutomationPanel.ts`) and main (`electron/messengerAutomation/index.ts`, `callPlatforms.ts`). No call sites change.
- `test/automationPlatform.test.ts` gains Messenger lookalike cases.
- Windows and macOS alike: pure shared code.
