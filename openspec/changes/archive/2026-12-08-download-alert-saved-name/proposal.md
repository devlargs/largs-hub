# Proposal

## Why

The download-complete alert names the file by the name the website suggested (`item.getFilename()`), not the name it was saved under (issue #181). With a download folder set, a file that would overwrite an existing one is saved as "report (1).pdf", yet the alert still says "report.pdf". Opening the file from the alert already uses the real path; only the name shown is wrong.

## What Changes

- The alert shows the name of the file as saved on disk (the last part of the save path), falling back to the suggested name only if no save path is known.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `downloads`: "Download alert" says the alert names the file as saved, with a scenario for a renamed duplicate.

## Impact

- `electron/uniqueFilename.ts` gains a pure `savedFileName(savePath, suggestedName)` helper; `electron/downloads.ts` passes its result to `noteDownloadCompleted`.
- `test/uniqueFilename.test.ts` covers the helper.
- Both Windows and macOS: shared main-process code built on `path`, no platform branch.
