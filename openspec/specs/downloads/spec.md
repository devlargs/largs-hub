# downloads Specification

## Purpose

Controls what happens when a web page inside the app downloads a file: where it is saved, whether the file or its folder opens when it finishes, and a small completion alert that can show the file in File Explorer (Windows) or Finder (macOS). Files that could run code are never opened automatically.

## Requirements

### Requirement: Downloads from service pages are handled

The app SHALL apply the download settings to every download started from a service page, from windows those pages open (including in-app call windows), from the link preview, and from the right-click "Save Image", "Download File" and "Download Video" items, on both Windows and macOS.

#### Scenario: Download from a service

- **WHEN** a page in a service view starts a download
- **THEN** the download follows the Downloads settings described below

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

### Requirement: Only the app can change the download folder

The app SHALL accept a new download folder only from the folder picker it shows itself, so no web page can redirect downloads to another location; the only other change allowed SHALL be resetting it to the save dialog, from the app's own settings page.

#### Scenario: Folder set without the picker

- **WHEN** anything other than the native folder picker tries to set a download folder path
- **THEN** the setting is not changed

### Requirement: Never overwrite an existing file

The app SHALL, when saving into the chosen download folder, pick a name that does not overwrite an existing file, the way browsers do: "report.pdf", then "report (1).pdf", "report (2).pdf" and so on. A name starting with a dot SHALL keep the dot as part of the name, and only the last extension of a double extension SHALL be kept after the number. After 1000 numbered attempts the original name SHALL be used.

#### Scenario: Name already taken

- **WHEN** "report.pdf" and "report (1).pdf" already exist in the download folder and another "report.pdf" is downloaded
- **THEN** it is saved as "report (2).pdf"

#### Scenario: Double extension

- **WHEN** "archive.tar.gz" already exists and it is downloaded again
- **THEN** the new file is saved as "archive.tar (1).gz"

#### Scenario: Dotfile

- **WHEN** ".gitignore" already exists and it is downloaded again
- **THEN** the new file is saved as ".gitignore (1)"

### Requirement: Open folder on finish

The app SHALL, when "Open folder on finish" is on (the default), open the finished file's folder with the file selected, in File Explorer on Windows and Finder on macOS. Cancelled or failed downloads SHALL NOT open anything.

#### Scenario: Download completes with the setting on

- **WHEN** a download finishes and "Open folder on finish" is on
- **THEN** its folder opens with the file selected

#### Scenario: Download cancelled

- **WHEN** a download is cancelled or fails
- **THEN** no folder or file is opened

### Requirement: Open file on finish with a safe-type allowlist

The app SHALL, when "Open file on finish" is on (off by default), open a finished download with the computer's default app only if the user started it, either by clicking on the page or with the app's right-click "Save Image", "Download File" or "Download Video" item, and its extension, in any letter case, is one of: pdf, txt, csv, docx, xlsx, pptx, png, jpg, jpeg, gif, webp, bmp, heic, avif, tif, tiff, mp3, m4a, wav, ogg, opus, flac, mp4, m4v, mov, webm, mkv, avi. Any other file SHALL be shown in its folder instead, once.

#### Scenario: Safe document

- **WHEN** "Open file on finish" is on and the user clicks to download "invoice.PDF"
- **THEN** the file opens in the computer's PDF viewer

#### Scenario: Saved from the right-click menu

- **WHEN** "Open file on finish" is on and the user right-clicks an image and picks "Save Image", and "photo.png" finishes downloading
- **THEN** the file opens in the computer's image viewer, on both Windows and macOS

#### Scenario: Unsafe type from the right-click menu

- **WHEN** "Open file on finish" is on and the user picks "Download File" on a link to "setup.exe"
- **THEN** the file is not opened and its folder is shown with it selected instead

#### Scenario: Program

- **WHEN** "Open file on finish" is on and "setup.exe" finishes downloading
- **THEN** the file is not opened and its folder is shown with it selected instead

#### Scenario: Download without a click

- **WHEN** a page starts a download of "photo.jpg" without the user clicking anything
- **THEN** the file is not opened and is shown in its folder instead

#### Scenario: Archive

- **WHEN** "Open file on finish" is on and "photos.zip" finishes downloading
- **THEN** it is shown in its folder rather than opened

#### Scenario: Risky document formats

- **WHEN** "Open file on finish" is on and a .docm, .doc, .xls, .rtf, .html or .svg file, or a file with no extension, finishes downloading
- **THEN** it is shown in its folder rather than opened

#### Scenario: Both open settings on

- **WHEN** "Open file on finish" and "Open folder on finish" are both on and "setup.exe" finishes
- **THEN** its folder is opened once, with the file selected

### Requirement: Windows file name tricks are not auto-opened

The app SHALL, on Windows only, ignore trailing dots and spaces when checking a file's type and SHALL never auto-open a file whose name contains a colon. On macOS the name SHALL be checked as it is.

#### Scenario: Trailing dot on Windows

- **WHEN** on Windows a download named "run.exe." finishes with "Open file on finish" on
- **THEN** it is treated as an .exe and shown in its folder instead of opened

#### Scenario: Colon in the name on Windows

- **WHEN** on Windows a download named "a.pdf:evil.exe" finishes
- **THEN** it is not opened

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

### Requirement: One alert counts a batch of downloads

The app SHALL show at most one download alert at a time, across all services, re-labelling it in place as more downloads finish: "Download complete" for a single download, and "Downloaded X/Y" once a batch has more than one, where Y counts the downloads in the batch and X those that finished. Cancelled or failed downloads SHALL be taken out of Y. A new batch SHALL start once nothing is downloading and the alert has been dismissed.

#### Scenario: Two downloads at once

- **WHEN** two downloads start and the first finishes
- **THEN** the alert reads "Downloaded 1/2", and changes to "Downloaded 2/2" when the second finishes

#### Scenario: One of two fails

- **WHEN** two downloads start, the first finishes (alert reads "Downloaded 1/2") and the second is cancelled
- **THEN** the cancelled download is taken out of the count, so the alert no longer waits on it

#### Scenario: Later download after dismissing

- **WHEN** the alert has been dismissed, nothing is downloading, and a new download finishes
- **THEN** the alert reads "Download complete" again

### Requirement: Alert follows the main window

The app SHALL keep the download alert against the main window's bottom-right corner as the window moves or resizes, SHALL hide it while the main window is minimized or hidden to the tray (close to tray, minimize to tray, or the tray menu's "Hide window") and show it again when the window is restored or shown, and SHALL close it when the main window closes.

#### Scenario: Window minimized

- **WHEN** the main window is minimized while an alert is showing, or a download finishes while it is minimized
- **THEN** the alert is not shown until the window is restored

#### Scenario: Window hidden to the tray

- **WHEN** the main window is closed to the tray or hidden from the tray menu while an alert is showing, or a download finishes while it is hidden
- **THEN** the alert is not shown until the window is shown again

#### Scenario: Window shown from the tray

- **WHEN** the main window is shown again from the tray while an alert is still open
- **THEN** the alert reappears against the window's bottom-right corner

#### Scenario: Window moved

- **WHEN** the user drags the main window
- **THEN** the alert moves with the window's bottom-right corner

### Requirement: Downloading services are not unloaded

The app SHALL NOT hibernate a service while it has a download in progress, and showing a service again after one of its links started a download SHALL NOT start the same download again.

#### Scenario: Idle service downloading

- **WHEN** a service's idle time passes the hibernation limit while it is downloading a file
- **THEN** the service is not unloaded and the download continues

### Requirement: Download diagnostics are redacted

The app SHALL write one line per download to the main-process console (visible only when the app is started from a terminal) giving the service partition, where the download came from, the page and redirect chain, the type, file name, whether it was user-initiated and its size, and SHALL redact every URL to its scheme, host, path (cut to 80 characters) and query parameter names, dropping parameter values except Facebook's "dl" flag.

#### Scenario: Signed media link

- **WHEN** a download URL carries signed token query values
- **THEN** the logged URL shows only the parameter names, not their values
