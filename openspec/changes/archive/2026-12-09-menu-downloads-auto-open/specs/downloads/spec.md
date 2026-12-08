## MODIFIED Requirements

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
