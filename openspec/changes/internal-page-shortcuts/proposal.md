# Proposal

> **Status: parked.** Saved to revisit later; no decision has been made and nothing is planned yet.

## Why

The find (Ctrl+F) and zoom (Ctrl+=, Ctrl+-, Ctrl+0) shortcuts act on whatever service is active. When that service is an internal page with no web page behind it (today, the retired Note Taker screen), Ctrl+F opens a find bar that has nothing to search, and zoom stores a zoom level for a page that can't be zoomed. The titlebar can then show a zoom percentage that changes nothing.

## What Changes

To decide:

- **Option A:** ignore find and zoom while an internal page is on screen, from the keyboard and from the app interface alike.
- **Option B:** keep today's behaviour.
- **Option C:** make find and zoom work on internal pages (search and zoom the React page), if more internal pages are planned.

Questions to settle first:

- Will there be more internal pages, or is the retired Note Taker the only one left?
- Should the titlebar zoom indicator be hidden for internal pages either way?

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `page-tools`: the find-in-page and per-service zoom requirements would say what happens on internal pages.

## Impact

- Renderer: the app-wide shortcut hook and the find bar.
- Main: the zoom shortcuts handled in service views are unaffected, since internal pages have no service view.
- Windows and macOS alike (find and zoom are on the Control key on both).
