# app-updates Specification

## Purpose

Lets the user check for a newer Largs Hub release on GitHub, download it with checksum verification, and install it with a relaunch on Windows and macOS, and shows the release notes in an in-app Changelog page.

## Requirements

### Requirement: Checking for updates on request

The app SHALL check for updates only when the user asks, from the "Software update" row in Settings → Updates ("Check for Updates") or from the foot of the password lock screen ("Check for updates", then "Check again"). A check SHALL ask GitHub for the latest published release of Largs Hub. While a check or a download is running, another check MUST NOT start.

#### Scenario: Manual check from Settings

- **WHEN** the user clicks "Check for Updates"
- **THEN** the row shows "Checking..." with a spinner until GitHub answers

#### Scenario: Check from the lock screen

- **WHEN** the workspace is password-locked and the user clicks "Check for updates" at the foot of the lock screen
- **THEN** the update check runs without the password being entered

### Requirement: Only strictly newer versions are offered

The app SHALL offer an update only when the latest release's version (with or without a leading "v") is strictly newer than the installed version, comparing major, minor and patch numbers. A release tag that isn't a plain `major.minor.patch` version (for example a pre-release like `v0.1.42-rc1`) MUST NOT be offered, and an older or equal version MUST NOT be offered.

#### Scenario: Newer release

- **WHEN** the installed version is 0.1.9 and the latest release is v0.1.10
- **THEN** the update is offered

#### Scenario: Older release

- **WHEN** the installed version is newer than the latest published release
- **THEN** no update is offered and the row reads "v<installed> — Up to date"

#### Scenario: Pre-release tag

- **WHEN** the latest release is tagged `v0.2.0-rc1`
- **THEN** no update is offered

### Requirement: Platform-specific update file

The app SHALL pick the release file for the computer it runs on: on Windows the installer `.exe`, the same one for every processor; on macOS the `.dmg` built for this processor (`-arm64.dmg` on Apple silicon, `-x64.dmg` on Intel). When the release has no file for this computer, no update SHALL be offered. The file MUST be hosted on GitHub over HTTPS; otherwise the update is not offered.

#### Scenario: Apple silicon Mac

- **WHEN** an update is checked on an Apple silicon Mac and the release has both DMGs
- **THEN** the arm64 DMG is the one downloaded

#### Scenario: Windows on Arm

- **WHEN** an update is checked on a Windows on Arm computer
- **THEN** the release's Windows installer is downloaded, the same file x64 computers get

#### Scenario: Missing file for this platform

- **WHEN** the latest release has no file for this computer's platform
- **THEN** the row reads "v<installed> — Up to date"

### Requirement: Update status display

The app SHALL describe the update state in the "Software update" row and on the lock screen as: "v<installed>" before any check; "Checking..."; "v<installed> — Up to date" (green); "v<installed> → v<new> available" (accent colour) with an "Update Now" button ("Update now" on the lock screen); "v<new> available — download it from GitHub" with a "Download" button; "Downloading v<new>... <n>%" with a progress bar in Settings; and a red failure message after a failed check or a failed download or install.

#### Scenario: Update available

- **WHEN** a check finds version 0.2.0 while 0.1.9 is installed and GitHub publishes its checksum
- **THEN** the row reads "v0.1.9 → v0.2.0 available" and shows "Update Now"

### Requirement: Updates without a checksum are never installed

The app MUST NOT install an update for which GitHub publishes no valid SHA-256 checksum. Such an update SHALL be shown as "v<new> available — download it from GitHub" with a "Download" button that opens the release's GitHub page in the default browser.

#### Scenario: Release without checksum

- **WHEN** the newer release's file has no SHA-256 digest
- **THEN** no "Update Now" button is shown
- **AND** "Download" opens `https://github.com/devlargs/largs-hub/releases/tag/v<new>` in the browser

### Requirement: Verified download

The app SHALL download the update over HTTPS only, following at most 5 redirects, each of which MUST stay on GitHub's download hosts. The download MUST fail when the connection is idle for 30 seconds, when it is cut off, when the received size differs from the announced size, or when its SHA-256 doesn't match GitHub's checksum; a failed download SHALL be deleted and nothing installed. Download progress SHALL be shown as a whole percentage when the size is known.

#### Scenario: Checksum mismatch

- **WHEN** the downloaded file's SHA-256 differs from the published checksum
- **THEN** the update is not installed and the row reads "Update failed to download or install"

#### Scenario: Stalled download

- **WHEN** the connection sends no data for 30 seconds
- **THEN** the download fails and the partial file is deleted

### Requirement: One download at a time

The app SHALL run at most one update download at a time. A second "Update Now" (from the lock screen, or after leaving and reopening Settings) MUST join the running download instead of starting another, and the progress SHALL keep showing in every place that shows the update row, even after navigating away and back. A check made during a download SHALL report the update being downloaded.

#### Scenario: Leaving Settings mid-download

- **WHEN** the user leaves Settings while an update downloads and comes back
- **THEN** the row still shows "Downloading v<new>... <n>%" instead of "Check for Updates"

### Requirement: Re-check before installing

The app SHALL hash the downloaded file again immediately before running it and MUST refuse to install it if it changed since it was verified. Each download SHALL go to a new randomly named folder in the system temp folder.

#### Scenario: File changed on disk

- **WHEN** the downloaded file is modified between the download check and the install
- **THEN** the install is refused and the file is deleted

### Requirement: Install and relaunch on Windows

The app SHALL, on Windows only, run the downloaded installer silently as an update, then quit (forcing exit about 2 seconds later if something keeps it open), and the installer SHALL reopen the app on the new version when it finishes.

#### Scenario: Update Now on Windows

- **WHEN** the verified installer has been downloaded on Windows
- **THEN** the app closes, the installer runs without showing its wizard, and Largs Hub reopens on the new version

### Requirement: Install and relaunch on macOS

The app SHALL, on macOS only, replace the installed app in place when it can: after the app quits, the new app is copied out of the verified DMG next to the old one and swapped in, the DMG is deleted, and the app is reopened. If the swap fails at any step the old app MUST be kept and reopened.

#### Scenario: App in Applications

- **WHEN** the verified DMG has been downloaded and the app runs from a writable Applications folder
- **THEN** the app quits and reopens on the new version without the user opening the DMG

### Requirement: macOS fallback when the app can't replace itself

The app SHALL, on macOS only, open the downloaded DMG in Finder for the user to drag the new app over, and then quit, when the running copy can't replace itself: it runs from the mounted DMG, from a translocated read-only copy, or from a development build, or its folder isn't writable.

#### Scenario: App running from the DMG

- **WHEN** the app is running from the mounted disk image
- **THEN** the downloaded DMG opens in Finder and the app quits

### Requirement: Updating while locked

The app SHALL allow checking for and installing updates from the password lock screen without the password, and the app MUST come back locked after it reopens.

#### Scenario: Update from lock screen

- **WHEN** the user clicks "Update now" on the password lock screen
- **THEN** the update installs and the app reopens on the lock screen

### Requirement: Cleaning up old update files

The app SHALL remove files left in the temp folder by earlier updates about 15 seconds after launch, never touching a download in progress. A file still in use SHALL be skipped and removed on a later launch.

#### Scenario: After an update

- **WHEN** the app relaunches after installing an update
- **THEN** the previous installer is removed from the temp folder shortly after start

### Requirement: In-app Changelog page

The app SHALL show a Changelog page, opened from the titlebar's Changelog button, listing the release notes bundled with the installed version, newest first. Each release SHALL show "v<version>" (or "Unreleased") and its date in the user's locale when given, and the installed version SHALL be marked "Installed". Releases with no notes SHALL be left out, and "No release notes found." SHALL be shown when there are none.

#### Scenario: Opening the changelog

- **WHEN** the user clicks the Changelog button in the titlebar
- **THEN** the release notes are shown, with the installed version marked "Installed"

### Requirement: Changelog formatting and links

The app SHALL render bold text, inline code and links in release notes as formatting, never as page markup. Only http(s) links SHALL be clickable, and they MUST open in the default browser, never inside the app.

#### Scenario: Link in the notes

- **WHEN** the user clicks a link in a release note
- **THEN** it opens in the default browser and the app stays on the Changelog page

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
