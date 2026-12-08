<div align="center">

# Largs Hub

**An open-source workspace browser — all your web apps in one window.**

A free, privacy-friendly alternative to [Rambox](https://rambox.app/). Keep Gmail, WhatsApp, Messenger, Google Chat, and any other web app together in one window — one click apart, each in its own isolated session.

[![Latest release](https://img.shields.io/github/v/release/devlargs/largs-hub?label=download&logo=github)](https://github.com/devlargs/largs-hub/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/devlargs/largs-hub/total?logo=github)](https://github.com/devlargs/largs-hub/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/download-Windows-0078D6?logo=windows&logoColor=white)](#download-windows)
[![Platform](https://img.shields.io/badge/download-macOS-000000?logo=apple&logoColor=white)](#download-macos)
[![Built with Electron](https://img.shields.io/badge/built%20with-Electron-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)

**🌐 Website: [devlargs.github.io/largs-hub](https://devlargs.github.io/largs-hub/)**

### 👉 Download: [Windows](https://github.com/devlargs/largs-hub/releases/latest/download/Largs%20Hub%20Setup.exe) · [macOS (Apple Silicon)](https://github.com/devlargs/largs-hub/releases/latest/download/Largs-Hub-arm64.dmg) · [macOS (Intel)](https://github.com/devlargs/largs-hub/releases/latest/download/Largs-Hub-x64.dmg)

_Windows: run the installer. macOS: open the `.dmg` and drag Largs Hub into Applications. See [Installation](#installation) if your system warns you on first launch._

</div>

<img width="1919" alt="Largs Hub main window" src="https://github.com/user-attachments/assets/8d1ebad9-72c3-41ff-838a-b05d49f6fd82" />

<details>
<summary><b>More screenshots</b></summary>

<img width="1874" alt="Multiple services" src="https://github.com/user-attachments/assets/15848abc-a1db-4bbe-a63e-4aa60ae8f3ce" />
<img width="1910" alt="Settings" src="https://github.com/user-attachments/assets/57d944e6-a2d0-4c86-8458-e95f4d2f3d17" />
<img width="767" alt="Add service" src="https://github.com/user-attachments/assets/6f1f53de-8fbe-45c7-a1f3-cf23ebebb38c" />

</details>

---

## Why Largs Hub?

Juggling a dozen browser tabs for the apps you use all day is noisy and easy to lose. Largs Hub gives each web app a dedicated home in a single, distraction-free window — with real unread badges, isolated logins, and a native desktop feel. It's fully open source, has no telemetry or subscription, and works without an account. Sign in only if you want your services and settings to follow you between computers.

## Features

|                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🗂️ **Unified workspace**               | Add any web app by URL, or pick from presets like Gmail, WhatsApp, Messenger, Google Chat, Google Messages, Letterboxd and YouTube. A workspace holds one YouTube service, so its tile is greyed out once it's added. Reorder by drag-and-drop or `Alt`+`↑`/`↓`, and give any service a custom icon. Right-click → **Hide service** takes a service out of the sidebar without disabling it: it keeps running, its unread count stops showing (sidebar, tray and taskbar / Dock), and **Settings → Privacy → Hidden services** lists it with an **Unhide** button.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 🔒 **Isolated sessions**               | Every service runs in its own Chromium session partition, so logins and cookies never mix. Sign in to two accounts of the same app without conflict. The one exception is Google: a new service (added here or synced from another computer) starts signed in to the Google account you last signed in with on this computer, a service that isn't signed in to Google picks that account up when it opens Google's sign-in ("Sign in with Google" on Reddit, for example), and you can switch or sign out inside it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 🔔 **Real unread badges**              | Per-service detection (Gmail's feed, Messenger and WhatsApp page counts, and window-title counts) shows unread counts in the sidebar, on the taskbar button (Windows) or the Dock icon (macOS), and on the tray icon: a red dot on the app icon in the notification area (Windows), or the count beside a menu-bar icon that follows light and dark menu bars (macOS). For Google Messages, the titlebar also shows the paired phone's status (battery low, Wi-Fi or mobile data, not reachable), and the sidebar icon is marked when the phone's battery is low or the phone isn't reachable. It comes from the page's banners, so there's no exact battery % or signal strength.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 💤 **Service hibernation**             | Optionally unload idle services to reclaim RAM. They reload on the next click and stay signed in. A service playing audio, in a call (its call window is open), running automation, downloading or showing the floating YouTube player is never unloaded.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 📺 **Floating YouTube player**         | Switch away from YouTube while a video is playing and it moves into a small player in the bottom-right corner of the app, above whatever service (or Home) is on screen, so it keeps playing while you work. It stays inside the app window: drag it anywhere in the service area, but never past its edges. Click the video to pause or play. Going back to YouTube, or the player's **Back to YouTube** button, puts the video back in the page, and its close button pauses it. It hides while a dialog such as Settings is open, and locking the workspace closes it. Windows and macOS.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 🔎 **Link preview & find**             | Open a link in an in-app popup with **View Link** from the right-click menu, or grab it with **Copy Link**; **Copy Page Link** copies the address of the page you're on (a Messenger chat, Reddit post or Gmail email). Search a page with `Ctrl`+`F`. On Reddit, right-click a video → **Download Video** saves it as an MP4 with sound. Reddit's "Get the Reddit App" sheet, which has no close button, is removed for you.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 🖥️ **Native desktop feel**             | Back/forward/reload in the title bar, per-service zoom, remembered window size and position, native menus, and a dark Catppuccin theme. Custom window buttons on Windows, native traffic lights on macOS.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ⌨️ **Keyboard shortcuts**              | `Ctrl`+`1` opens Home and `Ctrl`+`2`–`9` jump to the first eight services in the sidebar, skipping hidden ones (hold `Ctrl` to see the numbers), even while a web app has focus. On macOS `Cmd`+`1`–`9` works too (hold `Cmd` or `Ctrl`), while find and zoom stay on the Control key.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 📥 **Download handling**               | Choose a download folder, and optionally open the file or folder and get an alert when a download finishes, with a link that shows the file in File Explorer (Windows) or Finder (macOS). Only documents, images, audio and video open automatically; programs, scripts, installers and archives are shown in their folder instead.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 🕶️ **Privacy & focus**                 | Per-service sound and notification switches, blur when inactive, and a privacy cover that hides part of a service's page, with its size, opacity and pattern (or no pattern) set in **Settings → Privacy**. The cover lifts while a photo or video is open full screen (WhatsApp's media viewer, or any video in full screen).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 🔐 **Workspace lock**                  | Optional master password (at least 4 characters) that locks the workspace on launch, when you lock your computer, after it has been minimized for a while, or straight away from the lock button at the bottom of the sidebar. **Don't lock automatically** turns off the minimized and computer-lock triggers, leaving launch and the lock button. Turning it off asks for the password and removes it (here and, when signed in, from your account), so turning it on again asks for a new one; repeated wrong guesses make you wait. The locked window can still be moved, minimized, maximized and closed (the title bar buttons on Windows, the traffic lights on macOS). You can also check for and install updates from the lock screen; the app reopens locked. While it's locked, services make no sound: no notification sounds or chimes, though a call already open in its own window keeps its audio. Automation keeps running behind the lock. It's a screen lock, not encryption.                                                                                                                                                                                                                                                                      |
| 🔑 **Saved passcodes**                 | **Settings → Passcodes** keeps PINs, passwords and other codes, each with an optional username and the service it's for. Click into a sign-in page's password or username box and the passcodes saved for that service, or for any other service on the same website (a renamed or second copy of it), are offered in a menu right under it; or right-click any text field → **Fill passcode** (this also lists passcodes saved for every service). Either way it's typed key by key (the passcode or its username), so PINs split across separate boxes fill too. **Copy** puts a passcode on the clipboard and clears it after 30 seconds. Signed out, each passcode is encrypted on the computer: by your account's data protection on Windows, and on macOS by a key the app keeps itself. On macOS the app doesn't use the Keychain at all (not even for the services' logins), so macOS never asks for your login password after an update. The list in Settings starts folded. Signed in to a Largs Hub account, they're kept in the account instead, end to end encrypted, and nowhere on the computer (see [Accounts & sync](#accounts--sync)). A passcode is never shown again once saved. With the workspace lock on, they're behind your master password. |
| 🧺 **Tray & startup**                  | Close or minimize to the system tray (the menu bar on macOS): click the icon to bring the window back, right-click it (or Ctrl-click on macOS) for a menu that jumps to any service. Launch at login (the toggle shows what Windows or macOS will really do, so turning it off in the system's startup settings shows in Largs Hub too). Only one copy runs: launching the app again brings the open window to the front.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ✅ **Todo**                            | A daily task list that carries unfinished work forward. The Todo service is the [Tasks](https://tasks.ralphlargo.com) web app, which keeps tasks on the device or in a Notion database you connect.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 🤖 **Messenger & WhatsApp automation** | Optional automation panel for Messenger and WhatsApp: scheduled and interval messages, emoji bursts, random messages from saved lists, and automated call cycles (an in-app popup on Messenger, muted inside the page on WhatsApp). It remembers each account's last settings.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ⬆️ **Auto-updates**                    | Checks GitHub Releases, then downloads the latest version, verifies it against the sha256 checksum GitHub publishes, installs it and reopens the app, on Windows and macOS. An update with no checksum is never installed; it links to its GitHub page to download by hand.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ☁️ **Accounts & sync**                 | Optional. Sign in with an email and password (**Settings → Account**) to keep your services and settings in sync across your Windows and Mac computers. One computer uses the account at a time: signing in on another one locks the first until you choose **Use Largs Hub here**. Web app logins don't sync. See [Accounts & sync](#accounts--sync).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 🕵️ **Private by design**               | No telemetry, and no account needed. Your services and settings live in a local `electron-store` file, and each service's login stays in its own session on your machine. Signed in, the services and synced settings are also saved to your account.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Installation

### Download (Windows)

**Easiest way — one click:**

### ⬇️ [Download the latest Largs Hub installer](https://github.com/devlargs/largs-hub/releases/latest/download/Largs%20Hub%20Setup.exe)

That link always gives you the newest version. It needs 64-bit Windows 10 or later. Once it downloads:

1. Open the downloaded **`Largs Hub Setup.exe`**.
2. If Windows shows a "Windows protected your PC" prompt, click **More info → Run anyway** (this appears because the app isn't code-signed yet).
3. Follow the installer — that's it.

**If the installer won't run:** Windows marks files downloaded from the internet, and SmartScreen or your antivirus may block the installer, sometimes without showing **Run anyway**. Remove the mark instead, either way:

- Right-click **`Largs Hub Setup.exe`** → **Properties**, tick **Unblock** at the bottom of the **General** tab, and click **OK**.
- Or run this in PowerShell, from the folder you downloaded it to:

  ```powershell
  Unblock-File -Path ".\Largs Hub Setup.exe"
  ```

Then open the installer again. You only need to do this once: in-app updates are downloaded by the app itself and install without the prompt.

> [!IMPORTANT]
> These warnings appear because the installer isn't code-signed, not because anything is wrong with it. They go away for everyone only once the app is signed with a code-signing certificate.

Prefer to see all versions and release notes? Browse the [**Releases**](https://github.com/devlargs/largs-hub/releases/latest) page. The installer is `Largs Hub Setup.exe` (NSIS), and it keeps itself up to date in-app.

### Download (macOS)

It needs macOS 13 (Ventura) or later. Pick the build for your Mac:

- **Apple Silicon (M1 and later):** [⬇️ `Largs-Hub-arm64.dmg`](https://github.com/devlargs/largs-hub/releases/latest/download/Largs-Hub-arm64.dmg)
- **Intel:** [⬇️ `Largs-Hub-x64.dmg`](https://github.com/devlargs/largs-hub/releases/latest/download/Largs-Hub-x64.dmg)

Once it downloads:

1. Open the `.dmg` and drag **Largs Hub** into **Applications**.
2. Open Largs Hub from Applications. The app isn't notarized by Apple yet, so macOS blocks it the first time. Go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway** next to the Largs Hub message. (On macOS 14 and earlier you can right-click the app and choose **Open** instead.)

**If macOS says "Largs Hub" Not Opened** ("Apple could not verify 'Largs Hub' is free of malware…"), click **Done**, not **Move to Trash**. Then either use **Open Anyway** as in step 2, or run this once in Terminal:

```bash
xattr -dr com.apple.quarantine "/Applications/Largs Hub.app"
```

This removes the "downloaded from the internet" flag, so the app opens normally. You only need to do this once. In-app updates download without that flag, so they won't hit this dialog again.

> [!IMPORTANT]
> This dialog appears because the app isn't signed and notarized by Apple, not because anything is wrong with it. It goes away for everyone only once the app is signed with an Apple Developer ID and notarized, which needs a paid Apple Developer account. Until then, use one of the steps above.

When an update is available, the app downloads it, closes, replaces the old version in Applications and reopens, the same as on Windows. If it can't replace itself (for example, it's still running from the `.dmg`, or you don't have permission to change the Applications folder), it opens the new `.dmg` instead so you can drag Largs Hub into Applications.

> **Linux:** There is no prebuilt Linux download yet. The packaging config includes an `.AppImage` target, so you can [build it from source](#development), but it's unofficial and untested.

## Getting Started

1. Launch Largs Hub.
2. Click **Add Your First Service** (later, the **Home** button at the top of the sidebar brings you back to **Add Service**).
3. Pick a preset, or choose **Custom** and enter a name and the web app's address (e.g. `https://mail.google.com`), then save.
4. Sign in once. Your session is remembered and isolated from every other service. If you've signed in to Google in another service, the new one starts signed in to that Google account (so does a service that arrives from another computer through sync), and so does an existing service when you use its "Sign in with Google".

Right-click a service in the sidebar for its options: enable, blur when inactive and privacy mode; a **Permissions** section with **Notifications**, **Sound**, **Microphone** and **Camera**; then edit, reload, clear data and remove. **Microphone** and **Camera** are separate switches. Both start on for services with calls (Messenger, WhatsApp, Slack, Discord, Telegram, Gmail and Google Chat) and off for everything else, so you can, for example, allow a service your microphone but not your camera. Either way, only the service's own pages can use them, never a sign-in page or embedded content from another site. App-wide settings are behind the gear icon in the title bar.

**Debug mode** (**Settings → Developer**) lets you inspect any page: press `F12` or `Ctrl`+`Shift`+`I` (`Cmd`+`Option`+`I` on macOS) to open DevTools for whatever has focus, a service or Largs Hub itself, or right-click a service and choose **Inspect Element**. It's off by default. DevTools close when the workspace locks and can't be opened again until you unlock.

Repeat for each app you want in your workspace.

## Accounts & sync

Accounts are optional. Signed out, Largs Hub works exactly as it always has, with everything on this computer.

**Settings → Account** lets you create an account with an email and password (at least 8 characters), sign in, reset a forgotten password by email, and sign out. Signed in, your workspace is saved to your account and changes sync a couple of seconds after you make them. Signing in on a new computer, Windows or Mac, brings back the same services in the same order, with the same names, addresses and switches, and the synced settings.

**What syncs:** your services (with their per-service switches, zoom and custom icon images), every General setting including **Launch at startup**, the Downloads settings, the privacy cover settings (including the pattern), the workspace lock (whether it's on, the master password, **Lock after** and **Don't lock automatically**), debug mode, the window's size and whether it's maximized, saved message lists, recent emojis, each service's automation panel settings, and scheduled automations.

- **Download folder.** It syncs as a folder inside your home folder, so `C:\Users\you\Downloads\Hub` on Windows becomes `~/Downloads/Hub` on a Mac, and it's created if it isn't there yet. A folder outside your home folder (another drive, a USB stick) stays on the computer that chose it. A folder inside app data (`AppData`, `Library`) or a hidden folder is never taken from the account.
- **Custom icons.** An uploaded icon travels with the account, so the service shows the same picture on Windows and macOS. An icon too big to sync is scaled down to 128px or smaller first (the sidebar shows it much smaller); a very large GIF, WebP, SVG or ICO that can't be scaled stays on the computer it was uploaded on.
- **Window.** Its size syncs and is used the next time the window opens; where it sits on the screen stays on each computer.
- **Workspace lock.** Turning it on or off, or changing the master password, on one computer does the same on the others; turning it off elsewhere unlocks a computer that's at the lock screen. Only the password's salted hash is stored, never the password.
- **Passcodes.** Signed in, saved passcodes live in your account and not on the computer's disk. They're end to end encrypted: a random key encrypts them, and the account stores that key only locked with your account password (PBKDF2-SHA-256, 600,000 rounds, then AES-256-GCM), which never leaves the app, so neither the sync server nor anyone with access to the database can read them, or even their names. Signing in unlocks them on that computer. To skip asking again at every start, the unlocked key (not the passcodes) is kept encrypted on the computer (Windows data protection; on macOS a key the app keeps) and removed when you sign out. Passcodes saved on a computer before signing in move into the account and off that computer. On a computer that was already signed in, **Settings → Passcodes** asks for your account password once. If you reset your password by email, passcodes saved under the old one can't be recovered: **Start over with no passcodes** clears them. Signing out removes them from the computer; they stay in your account.
- **Scheduled automations.** Only the computer using the account runs them, so a message is never sent twice. When another computer takes the account, the tasks pause here and carry on there; a signed-in computer that just started waits until it has synced before running any.

**What doesn't sync:**

- **Web app logins.** Gmail, Slack and the rest keep their cookies on each computer. On a new computer your services come back, but you sign in to each one again.
- **The window's position** and the wrong-password attempt count.

**One computer at a time.** When you start using your account on another computer, this one locks within a couple of seconds and shows which computer has it (for example "DESKTOP-1 (Windows) is using this account"). Your services are paused behind that screen. **Use Largs Hub here** takes the account back: the other computer locks, and this one loads the latest workspace and unlocks. **Sign out on this device** signs out instead and keeps your services here. With the workspace lock on, the master password screen comes after. A launch at sign-in never takes the account from the computer you're using: on Windows the app knows it was started at sign-in; on macOS it goes by what the system reports and, since recent versions may not report it, also treats a start within five minutes of logging in to the Mac, with **Launch at startup** on, as one. Quit and reopen it in those five minutes and the Mac shows the lock screen too; **Use Largs Hub here** takes the account.

The first time you sign in on a computer that already has services, to an account that has a workspace too, you choose which one to keep. Offline, the app works as usual and syncs once it's back online; it never locks itself because of what it last saw while offline. Signing out leaves your services and settings on the computer.

## Development

### Prerequisites

- [Node.js](https://nodejs.org/) 24.22.2, exactly. It's pinned in `.nvmrc` (`nvm use` or `fnm use` picks it up) and in `package.json`'s `engines`, and `.npmrc` sets `engine-strict`, so `npm install` refuses to run on any other version. CI uses the same version.
- npm
- To package the macOS app: a Mac (the build ad-hoc signs the bundle with `codesign`)

### Setup

```bash
git clone https://github.com/devlargs/largs-hub.git
cd largs-hub
npm install
```

Accounts and sync need a Firebase project. Copy `.env.example` to `.env` and fill in the web app config from the Firebase console. Without a `.env`, the app builds, runs and passes every check as normal, and **Settings → Account** says sync isn't set up.

### Run in development

```bash
npm run dev
```

Starts the Vite dev server, the Electron TypeScript watcher, and Electron itself (with hot reload) concurrently.

### Common scripts

| Script                                    | Description                                                |
| ----------------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                             | Run the app in development with hot reload                 |
| `npm run build`                           | Type-check and build the renderer + Electron bundles       |
| `npm run clean:electron`                  | Delete `dist-electron/` (`build` and `dev` do this first)  |
| `npm run electron:build`                  | Build and package an installer for this OS into `release/` |
| `npm run typecheck`                       | Type-check the renderer, Electron, and test projects       |
| `npm run lint` / `npm run lint:fix`       | Lint with ESLint                                           |
| `npm run format` / `npm run format:check` | Format with Prettier                                       |
| `npm test`                                | Run the Vitest unit suite                                  |

> **Windows packaging note:** If you hit symlink errors during `electron:build`, enable **Developer Mode** in _Settings → System → For developers_.
>
> **macOS packaging note:** `electron:build` on a Mac produces both DMGs (Apple Silicon and Intel). Releases build the Windows installer and both DMGs in GitHub Actions (`release.yml`).

### CI failure issues

`.github/workflows/ci-failure-issues.yml` watches other workflows through `workflow_run`. When a watched workflow fails or times out on a watched branch, it opens an issue titled `CI failing: <workflow> on <branch>` with the `ci-failure` label, listing the failed jobs and steps and the last 80 lines of each failed job's log. Each further failure adds a comment to that issue instead of opening a new one, and the next successful run closes it. Issues are matched by a hidden `<!-- ci-failure-tracker: workflow_id=…; branch=… -->` marker in the body, so renaming one is safe. Cancelled and skipped runs are ignored.

- **Watch another workflow:** add its `name:` to the `workflows:` list. Leave out reusable (`workflow_call`) workflows such as Checks: they never report a run of their own.
- **Watch another branch:** add it to `branches:` (default `[main]`).

`workflow_run` only fires for the copy of the file on `main`, so changes to it take effect once they're on `main`.

### Website

The project website lives in `website/`: a small [Vite](https://vite.dev/) + TypeScript site with its own `package.json`, separate from the app.

```bash
cd website
npm install
npm run dev     # local dev server
npm run build   # typecheck + build into website/dist
```

`.github/workflows/website.yml` builds it on every push to `main` that touches `website/` and deploys it to GitHub Pages (the repository's Pages source must be set to **GitHub Actions**). It's independent of the app's workflows both ways: a change that only touches `website/` doesn't run CI or publish an app release, and an app release doesn't redeploy the website. The download buttons always point at the latest GitHub release, so the site doesn't need a rebuild when the app ships.

## Tech Stack

- **[Electron](https://www.electronjs.org/) 45** — desktop shell with a layered `WebContentsView` architecture. A weekly workflow (`electron-support.yml`) fails once the Electron major drops out of Electron's supported window
- **[React 19](https://react.dev/)** + **[TypeScript](https://www.typescriptlang.org/)** — renderer UI, fully typed across main/preload/renderer
- **[Vite](https://vite.dev/)** — dev server and bundler, for the app and the website
- **[Tailwind CSS 4](https://tailwindcss.com/)** — styling with Catppuccin-style theme variables
- **[Zustand](https://github.com/pmndrs/zustand)** — lightweight renderer state (notification counts, update download, account and sync status)
- **[electron-store](https://github.com/sindresorhus/electron-store)** — local persistence for services and preferences
- **[Firebase](https://firebase.google.com/)** Auth (email and password) + Cloud Firestore — optional accounts and workspace sync, run from the renderer with the web SDK
- **[electron-builder](https://www.electron.build/)** — packaging (NSIS installer on Windows, DMG on macOS)
- **[Vitest](https://vitest.dev/)** + **ESLint** + **Prettier** — testing and code quality, run in CI on every push and PR

Updates don't use electron-updater: `electron/updater/` checks GitHub Releases itself and runs the installer (Windows) or swaps the app bundle in place (macOS, `electron/macUpdate.ts`), since neither build is code-signed.

## Architecture

Largs Hub is built on a three-layer `WebContentsView` stack hosted in a single frameless window:

- **UI view** — the React app (sidebar, titlebar, modals, settings), rendered transparently over the full window.
- **Service views** — one `WebContentsView` per enabled service, each with its own `persist:service-<id>` session partition for isolated logins. Only the active one is visible.
- **Overlay views** — the link preview, layered on top. (Messenger calls open in their own window.)

The main process owns all persistence, native menus, notification detection (via pluggable per-service **badge adapters**), download handling, and the auto-updater. The renderer holds only runtime UI state and communicates through a typed IPC bridge (a handler in `electron/ipc/` or `electron/window/` ⇄ the `preload.ts` API ⇄ the `src/types.ts` interface). Payload types are declared once, in `electron/shared/types.ts`.

```
largs-hub/
├── electron/                 # Main process & preload
│   ├── main.ts               # Entry point: module wiring and app lifecycle
│   ├── window/               # The window, UI layer, link-preview overlay and window IPC
│   ├── preload.ts            # Typed contextBridge API
│   ├── serviceViews/         # Service-view creation, switching, hibernation, calls, sign-in popups, overlays
│   ├── store.ts              # electron-store schema & migrations
│   ├── downloads.ts          # Download session handling
│   ├── downloadToast.ts      # Download-complete toast
│   ├── updater/              # GitHub Releases auto-updater
│   ├── macUpdate.ts          # In-place app replacement on macOS
│   ├── notificationCounts.ts # Badge state, taskbar (Windows) / Dock (macOS) badge
│   ├── tray.ts               # Tray / menu bar icon and menu
│   ├── messengerAutomation/  # Messenger & WhatsApp automation: scheduler, IPC & scripts
│   ├── badge-adapters/       # Per-service unread-count detection
│   ├── ipc/                  # services (incl. the context menu), settings, security, cloud, passcode & list-group IPC
│   ├── cloudWorkspace.ts     # What syncs with an account, and the checks on a workspace from the cloud
│   ├── cloudApply.ts         # Applying a synced workspace: store, views, tray, lock
│   ├── cloudIcons.ts         # Rules for uploaded icons carried in the synced workspace
│   ├── customIconSync.ts     # Reading and writing those icon files
│   ├── passcodes/            # Saved passcodes: encrypted on the computer signed out, end to end encrypted in the account signed in
│   └── shared/               # Types, layout constants, shortcut, sidebar-visibility and remote-lock rules shared with the renderer
├── src/                      # React renderer
│   ├── components/           # UI components, with per-feature folders (settings/, sidebar/, …)
│   ├── hooks/                # React hooks, incl. the ones that mirror main-process state
│   ├── lib/                  # Renderer helpers, incl. Firebase (firebase.ts, cloudAuth.ts) and the sync engine (cloud-sync/)
│   ├── store/                # Zustand stores
│   ├── types.ts              # The window.electronAPI interface
│   ├── App.tsx
│   └── index.css
├── openspec/                 # OpenSpec config and baseline behaviour specs, one per capability
├── scripts/                  # Build helpers (macOS ad-hoc signing, changelog stamping, Electron support check, tray icon generator)
├── test/                     # Vitest unit tests
├── assets/                   # App & service icons, tray icons (assets/tray)
└── website/                  # Project website (Vite), deployed to GitHub Pages by website.yml
```

## Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Make your changes
4. Verify locally: `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm test` (CI runs all four)
5. Commit with a descriptive message (`git commit -m "feat: add your feature"`)
6. Push and open a Pull Request

### Guidelines

- Follow the existing style — TypeScript throughout, functional React components, Tailwind + CSS-variable theming.
- Keep the main / preload / renderer layers cleanly separated; add IPC in all three places (a main-process handler, `preload.ts`, `src/types.ts`).
- Make changes work on both Windows and macOS, or say why only one is affected.
- Keep PRs focused — one feature or fix each.
- Update `CHANGELOG.md` with a short, user-facing note for your change, and this README when the change affects what it describes.

## License

[MIT](LICENSE) © Ralph Largo
