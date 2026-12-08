# Design

## Context

`electron/badge-adapters/index.ts` has the title pattern twice: `TITLE_COUNT_RE` (used by `parseTitleCount`) and a hand-escaped copy inside the poll script built by `buildPollScript`, which runs in the page and returns before adapter selectors. Both are unanchored `/\((\d+)\)/`.

## Goals / Non-Goals

**Goals:** only a leading "(N)" counts; Gmail's title fallback keeps working; one source of truth for the pattern.

**Non-Goals:** changing Messenger/WhatsApp DOM scraping or the Gmail feed.

## Decisions

- **Anchor the shared pattern:** `/^\s*\((\d+)\)/`. The "(N) Title" prefix is the cross-app convention (Messenger, Slack, Discord, Facebook, X, YouTube notifications). Alternative of "first bracketed number unless it looks like a year" was rejected: guessing is what caused the bug.
- **Per-adapter title pattern:** `BadgeAdapter.titleCountPattern?: RegExp`, tried after the shared prefix. Gmail sets `/^[^()]*\((\d+)\) - /` (label, count, " - "), since its title is "Inbox (3) - name@gmail.com - Gmail". It only applies to Gmail hosts, so a video title on another service can't hit it.
- **Embed patterns via `RegExp.prototype.toString()`** into the poll script instead of a hand-escaped copy, so the page and main can't drift. `parseTitleCount(title, adapter?)` uses the same list, and tests run the generated script against fake titles.

## Risks / Trade-offs

- [A custom service whose site puts the count mid-title ("Inbox (3)") loses its badge] → Accepted; the issue's expected behaviour defines the prefix as the rule, and an adapter can add a format.
