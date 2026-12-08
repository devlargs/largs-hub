## ADDED Requirements

### Requirement: Failed checks are never reported as up to date

The app SHALL report "v<installed> — Up to date" only when GitHub answered the check and no newer release exists for this computer. When the check cannot complete (no network, an error or rate-limit response from GitHub, or a reply that can't be read), the app MUST show "Unable to check for updates" instead.

#### Scenario: Offline check

- **WHEN** the user clicks "Check for Updates" with no network connection
- **THEN** the row reads "Unable to check for updates" in red, not "Up to date"

#### Scenario: GitHub rate limit

- **WHEN** GitHub answers the check with an error status (for example 403 because the API rate limit is exhausted)
- **THEN** the row reads "Unable to check for updates"

### Requirement: Failed downloads are reported as download failures

The app SHALL show "Update failed to download or install" (red) when downloading, verifying or launching an update fails, and MUST NOT describe that failure as a failed check.

#### Scenario: Download fails

- **WHEN** the user clicks "Update Now" and the download or install fails
- **THEN** the row reads "Update failed to download or install" in red, not "Unable to check for updates"

## MODIFIED Requirements

### Requirement: Update status display

The app SHALL describe the update state in the "Software update" row and on the lock screen as: "v<installed>" before any check; "Checking..."; "v<installed> — Up to date" (green); "v<installed> → v<new> available" (accent colour) with an "Update Now" button ("Update now" on the lock screen); "v<new> available — download it from GitHub" with a "Download" button; "Downloading v<new>... <n>%" with a progress bar in Settings; and a red failure message after a failed check or a failed download or install.

#### Scenario: Update available

- **WHEN** a check finds version 0.2.0 while 0.1.9 is installed and GitHub publishes its checksum
- **THEN** the row reads "v0.1.9 → v0.2.0 available" and shows "Update Now"

### Requirement: Verified download

The app SHALL download the update over HTTPS only, following at most 5 redirects, each of which MUST stay on GitHub's download hosts. The download MUST fail when the connection is idle for 30 seconds, when it is cut off, when the received size differs from the announced size, or when its SHA-256 doesn't match GitHub's checksum; a failed download SHALL be deleted and nothing installed. Download progress SHALL be shown as a whole percentage when the size is known.

#### Scenario: Checksum mismatch

- **WHEN** the downloaded file's SHA-256 differs from the published checksum
- **THEN** the update is not installed and the row reads "Update failed to download or install"

#### Scenario: Stalled download

- **WHEN** the connection sends no data for 30 seconds
- **THEN** the download fails and the partial file is deleted
