## MODIFIED Requirements

### Requirement: Download folder setting

The app SHALL let the user choose a download folder only through the system folder picker ("Browse"), SHALL save downloads straight into that folder without asking, and SHALL show a save dialog for each download when no folder is chosen, which is the default. The × button next to a chosen folder SHALL go back to asking, and the setting SHALL show "System default (save dialog)" when no folder is set. When a download starts and the chosen folder can't be found (deleted, renamed, or on a drive or volume that is no longer connected), the app SHALL NOT let the download fail silently: it SHALL show the system folder picker, saying that the download folder wasn't found, SHALL make the picked folder the new download folder and save the download there, and if the picker is cancelled SHALL show a save dialog for that download instead, on both Windows and macOS.

#### Scenario: Folder chosen

- **WHEN** the user picks a folder with Browse and a page then downloads "report.pdf"
- **THEN** the file is saved into that folder with no dialog

#### Scenario: No folder chosen

- **WHEN** no download folder is set and a page starts a download
- **THEN** a save dialog asks where to save the file

#### Scenario: Resetting the folder

- **WHEN** the user clicks × next to the chosen folder
- **THEN** the setting shows "System default (save dialog)" and later downloads ask where to save

#### Scenario: Picker cancelled

- **WHEN** the user cancels the folder picker
- **THEN** the previously chosen folder is kept

#### Scenario: Chosen folder is missing

- **WHEN** the chosen download folder has been deleted, or is on a USB drive (Windows) or volume (macOS) that was disconnected, and a page starts downloading "report.pdf"
- **THEN** a folder picker says the download folder wasn't found, and after the user picks a folder "report.pdf" is saved there and Settings → Downloads shows the new folder

#### Scenario: Missing folder and picker cancelled

- **WHEN** the chosen download folder is missing and the user cancels the folder picker that appears for a download
- **THEN** a save dialog asks where to save that download, and the download folder setting is unchanged
