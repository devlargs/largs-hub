# Spec Delta

## MODIFIED Requirements

### Requirement: Download alert

The app SHALL, when "Download alert" is on (the default), show a small alert in the bottom-right corner of the main window when a download finishes, naming the file as it was saved on disk (including any " (1)"-style suffix added to avoid overwriting an existing file) and offering a link ("Open file location" on Windows, "Show in Finder" on macOS) that shows the file selected in its folder and closes the alert, plus a close button. The alert SHALL stay until dismissed, SHALL never take focus when it appears, and SHALL NOT appear for cancelled or failed downloads.

#### Scenario: Alert shown

- **WHEN** a download of "notes.txt" finishes with "Download alert" on
- **THEN** an alert reading "Download complete" and "notes.txt" appears at the window's bottom-right corner

#### Scenario: Renamed to avoid overwriting

- **WHEN** a download folder is set, "report.pdf" already exists there, and "report.pdf" is downloaded again with "Download alert" on
- **THEN** the file is saved as "report (1).pdf" and the alert reads "report (1).pdf", not "report.pdf"

#### Scenario: Show the file

- **WHEN** the user clicks the alert's "Open file location" (Windows) or "Show in Finder" (macOS) link
- **THEN** the file is shown selected in File Explorer or Finder and the alert closes

#### Scenario: Alert off

- **WHEN** "Download alert" is off and a download finishes
- **THEN** no alert appears
