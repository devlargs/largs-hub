# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Largs Hub is an open-source Rambox alternative: an Electron workspace browser that hosts multiple web apps (Gmail, Slack, Messenger, …) as isolated services in one window. Windows is the primary target platform, and macOS ships too (arm64 + x64 DMGs from `release.yml`).

## Think about both platforms

Every change has to work on **Windows and macOS**. When a bug is reported on one of them, check how the same code path behaves on the other before calling it fixed. Fix it for both, or say plainly why only one is affected. The same goes for new features. Things that usually differ:

- **Window chrome:** custom minimize/maximize/close buttons on Windows, native traffic lights on macOS (`window.electronAPI.platform`, `MAC_TRAFFIC_LIGHT_POSITION`).
- **App lifecycle:** `window-all-closed`, `activate` (Dock clicks), tray (notification area on Windows, menu bar on macOS).
- **Files:** path separators and drive letters (use `path`, never string concatenation), Windows file locks (`EBUSY`/`EPERM` while a file is open), `%TEMP%` vs `/var/folders`.
- **Keyboard:** Ctrl on Windows vs Cmd on macOS.
- **Installers and updates:** the NSIS `.exe` on Windows, a `.dmg` on macOS (`pickUpdateAsset` in `electron/updater/release.ts`). Both are unsigned.
- **Icons and badges:** `.ico`/taskbar overlay on Windows, `.icns`/Dock on macOS.

Say which platforms you reasoned about when you hand work back.

## Commands

```bash
npm run dev              # Vite dev server + tsc watch (electron) + Electron with --dev, concurrently
npm run build            # tsc (renderer typecheck) + vite build → dist/ + tsc electron → dist-electron/
npm run electron:build   # full build + electron-builder installer → release/
npm run typecheck        # all three tsconfig projects, no emit
npm test                 # Vitest, single run (npm run test:watch to watch)
npm run lint             # ESLint (npm run lint:fix to autofix)
npm run format           # Prettier write (npm run format:check to verify)
```

CI runs `typecheck`, `lint`, and `test` on every push and PR, so all three must pass before you hand work back.

### Website (`website/`)

The project website is a separate Vite + TypeScript site in `website/`, with its own `package.json` and lockfile. It is not part of the app's three TypeScript projects, and the root ESLint config ignores it.

```bash
cd website && npm install
npm run build            # tsc + vite build → website/dist (also the website's typecheck)
```

It has its own workflow, `.github/workflows/website.yml`, which builds it and deploys it to GitHub Pages when `website/` changes on `main`. Keep the two release paths apart: `release.yml` ignores `website/` when deciding whether to ship an app release, and `ci.yml` skips website-only changes, so a website change must never bump the version, build installers or publish a GitHub Release. Don't add website steps to the app's workflows or app steps to `website.yml`. A website-only change is verified with `npm run build` inside `website/` (don't start its dev server either), and it still gets a `CHANGELOG.md` bullet. The site uses the app's Catppuccin Mocha palette as tokens in `website/src/tokens.css`; the download buttons link to `releases/latest/download/...`, so they never need updating for a release, but keep the asset names in step with `pickUpdateAsset` and the README if the installer names change.

**Do not run or smoke test the app after making changes** — the user tests manually. Don't launch Electron, don't start the Vite dev server, and don't spin up any dev servers/ports for verification. Verify changes with the typecheck command above only.

**Update `CHANGELOG.md` with every change you make.** Add a short, user-facing bullet under the `## [Unreleased]` section (create it at the top if missing), matching the existing style. When a version is released, the `[Unreleased]` bullets move under a `## [x.y.z] (date)` heading.

**Update `README.md` with every significant change, in the same commit.** The README is what users read to learn what the app does, so whenever a change is something users need to be told about, the README has to say it before you hand the work back. A significant change is anything that makes the README wrong or incomplete: a feature added, removed or reworked, a platform-specific behaviour (install, update, shortcuts, window chrome, badges), a setting, a download or install step, a script, a dependency named in the Tech Stack, or a file shown in the Architecture tree. Check every claim the change touches on both Windows and macOS, and say "Windows only" or "macOS only" where it applies. Bug fixes that don't change what the README describes don't need it. When the change is something users would notice (a new feature, a removed one, a new setting or shortcut), also check whether the website (`website/index.html`) describes it and update it in the same commit.

Three TypeScript projects: `tsconfig.json` covers `src/` (renderer), `tsconfig.electron.json` covers `electron/` (main + preload, CommonJS, emits to `dist-electron/`), and `tsconfig.test.json` covers `test/`. `npm run typecheck` runs all three.

## Architecture

### Three-layer WebContentsView stack (electron/window/)

Everything hangs off one frameless `BrowserWindow`:

1. **uiView** — a `WebContentsView` running the React app, sized to the full window, transparent background. Loads `http://localhost:5173` in dev (when `NODE_ENV=development` or `--dev` flag, and only when running unpackaged), `dist/index.html` in prod. A packaged build has no menu items that open DevTools or reload (`devMode.ts`), since the console there could call `window.electronAPI` past the workspace lock. The only way in is debug mode (Settings → Developer, `devTools.ts`): F12 / Ctrl+Shift+I (Cmd+Option+I on macOS) or a service's Inspect Element, refused while locked, and anything open is closed on lock or when debug mode goes off.
2. **Service views** — one `WebContentsView` per enabled service, each with its own session partition (`persist:service-<id>`) so logins are isolated. Positioned to the right of the sidebar and below the titlebar via the `SIDEBAR_WIDTH` / `TITLEBAR_HEIGHT` constants; only the active one is visible.
3. **Overlay views** (e.g. the link preview) — added last so they render on top.

**Z-order rule:** child-view reordering is unreliable on Windows, so overlays don't get stacked above service views — instead the active service view is _hidden_. React modals do this by calling `bringUiToFront()` in a mount effect and `sendUiToBack()` on cleanup; main ref-counts these (`electron/uiLayer.ts`) so nested overlays work. Any new React modal that must appear over a service view needs this effect: use `useUiLayer(open)` from `src/hooks/useMainState.ts`.

**Native menus:** HTML menus/tooltips can't render above WebContentsViews, so all context menus are native `Menu.buildFromTemplate` in the main process. Results flow back to React via the `"context-menu-action"` IPC event, handled in `src/hooks/useServiceEvents.ts`.

**Hybrid modals:** the link preview modal shows arbitrary pages (iframes would be blocked by X-Frame-Options), so the page renders in a native `WebContentsView` while React draws the chrome (backdrop/header) around it. Both sides take their geometry from `electron/shared/layout.ts`.

**Shared layout constants:** every number where a native view's bounds have to line up with CSS — `SIDEBAR_WIDTH`, `TITLEBAR_HEIGHT`, `FIND_BAR_HEIGHT`, the link-preview geometry — lives in `electron/shared/layout.ts`. Main imports it directly; the renderer imports it as `@shared/layout` (aliased in `vite.config.ts` and `tsconfig.json`). Put pure values and pure functions there only — no `electron` or `node:` imports, since the file is compiled into both bundles. Never re-type one of these numbers in a component.

### IPC bridge — three files per change

Adding any main↔renderer capability touches three places, which must be kept consistent:

1. `electron/ipc/` (or `electron/window/ipc.ts` for window and z-order controls) — `ipcMain.handle` / `ipcMain.on` handler
2. `electron/preload.ts` — method on the `api` object exposed as `window.electronAPI`
3. `src/types.ts` — matching signature on the `ElectronAPI` interface

**Only the app may use the bridge.** The UI view is the only page with the preload. It runs sandboxed, and `uiViewGuard.ts` cancels any navigation away from the app (a dropped link or file would otherwise load there with `window.electronAPI`) and denies `window.open`. A handler that changes stored state (settings, the lock, the service list, files on disk) must also start with `if (!isFromApp(event)) …` (`appOrigin.ts`), and must never take a filesystem path from the renderer: get it from a native dialog in main instead, as `select-download-folder` does.

**Payload types are not duplicated.** `Service`, `TaskSpec`, `AutomationTask` and friends live once in `electron/shared/types.ts`; `store.ts` re-exports them, preload imports them from `./shared/types`, and `src/types.ts` re-exports them via `@shared/types`. Add or change a field there and both tsconfig projects fail until every caller agrees — so declare new payload shapes in the shared module, never in the layer that happens to need them first.

### Service views (electron/serviceViews/)

Service views live in `electron/serviceViews/`, one module per responsibility, with `index.ts` re-exporting the public API (the rest of `electron/` imports from `./serviceViews`, not from a file inside it; tests may reach in):

- `state.ts` — shared runtime state (the view map, `viewState.activeServiceId`/`windowFocused`/`viewsSuppressed`, idle timestamps) and the deps `main.ts` injects via `initServiceViews`
- `create.ts` — `createServiceView`: session partition, the Chrome identity (via `chromeIdentity.ts`), permission handlers (`permissions.ts`), per-load re-injection, keyboard shortcuts, `setWindowOpenHandler`
- `visibility.ts` — `showService`/`hideActiveService`, suppression while the workspace is locked, window focus/blur, view teardown and preloading
- `hibernation.ts` — the idle-view sweep (`hibernationPolicy.ts` decides)
- `layout.ts` — view bounds, the find-bar strip, the automation split
- `findZoom.ts`, `contextMenu.ts`, `overlays.ts` (blur/privacy), `polling.ts` (badge extraction and its poll rate), `callWindow.ts` (Messenger call popup)
- `scripts.ts` — every page script they inject, as pure strings/builders so they're snapshot-tested

Each service view gets: a desktop-Chrome identity for the OS it's running on (sites like Google/WhatsApp reject Electron). `userAgent.ts` builds the UA string, the `Sec-CH-UA*` headers and the `navigator.userAgentData` metadata from one pure function, and `chromeIdentity.ts` applies them: the session's header rewrite, plus Chromium's own UA override via `webContents.debugger` (`Emulation.setUserAgentOverride`), set before the first `loadURL` so the page never sees Electron's values. Any new `webContents` that loads service pages (a popup window, a preview) needs `applyChromeIdentity` / `loadWithChromeIdentity` too. Google's sign-in page rejects that Chrome anyway (it checks for Chrome-only page APIs Electron lacks), so while a view's top-level page is on `accounts.google.com` it presents as Firefox instead (`signInIdentity.ts`, switched per main-frame navigation in `chromeIdentity.ts`). The switch has to happen before a navigation starts: a server redirect that crosses onto or off the sign-in page is cancelled by `navigationGuard.ts` and restarted with `loadWithIdentityFor`, and nothing may call `setUserAgent()` mid-navigation (Chromium reloads the page, which loops). It also gets notification-count detection (title-pattern `(N)` plus per-service DOM polling via `executeJavaScript`, with decreases debounced in `notificationCounts.ts` to avoid badge flicker), Ctrl+1-9 service switching intercepted in `before-input-event`, and a `setWindowOpenHandler` that navigates in-view for the service's own domain / an allowlist of auth domains and ignores other http(s) links (they open via the "View Link" preview).

Messenger automation is split the same way in `electron/messengerAutomation/`: `index.ts` (IPC handlers + public API), `runtime.ts` (deps, task list, push/inject helpers), `tasks.ts` (the scheduler), `callCycle.ts`, `lifecycle.ts` (create/stop), `restore.ts`, `autoStop.ts`, and the pure `schedule.ts`, `notice.ts`, `validation.ts` and `scripts.ts`.

Keep new logic in the module that owns it, and follow the file-size rule under Code Style and Structure. Page scripts go in the folder's `scripts.ts`.

### State

All persistence is `electron-store` in the main process (`StoreSchema` in `electron/store.ts`): services, window bounds, download settings. React holds runtime state only and syncs via IPC; there are small zustand stores for notification counts (`src/store/notifications.ts`), the update download (`src/store/update.ts`) and the account/sync status (`src/store/cloud.ts`).

### Accounts and cloud sync (optional)

Firebase (Auth email/password + Firestore, web modular SDK) runs **in the renderer** only: `src/lib/firebase.ts` (lazy-loaded; `firebaseEnv.ts` says whether the build has the six `VITE_FIREBASE_*` values, and with any missing the whole feature switches itself off), `cloudAuth.ts`, and the engine in `src/lib/cloud-sync/` (`core.ts`, `session.ts`, `workspace.ts`, `index.ts`). Main stays the source of truth for the workspace and the lock: the renderer reads the workspace only through `window.electronAPI.cloud.exportWorkspace()` and writes it only through `cloud.applyWorkspace()`, which `electron/ipc/cloud.ts` checks with `sanitizeCloudWorkspace` (`electron/cloudWorkspace.ts`, pure: the `SYNCED_KEYS` allowlist, with why each other key never syncs) and applies with `electron/cloudApply.ts`. Main watches the synced keys while sync is on and sends `cloud-workspace-changed` after a 2 s debounce, skipping its own applies and unchanged fingerprints (the echo-loop guard). Two Firestore docs per account, no subcollections (the security rules only allow these): `users/{uid}` (the workspace) and `sessions/{uid}` (the one active computer). The account password never reaches main. A new synced setting goes in `CloudWorkspace` (`electron/shared/types.ts`), `SYNCED_KEYS` and `normalize` in `cloudWorkspace.ts`, with any side effect of applying it in `cloudApply.ts`. A setting that means something different on another computer is translated rather than left out (`cloudDeviceSettings.ts`: the download folder travels relative to the home folder, the window as a size without a position), and anything from the account is checked harder than the same value read from disk. Scheduled automation syncs too, but only the computer that has the session runs it: `automationGate.ts` (wired in `automationRunner.ts`) waits for the first sync at launch, pauses on the remote lock and restarts from a replaced list. **Passcodes, signed in,** live in the account only, end to end encrypted: `src/lib/passcodeKey.ts` wraps a random key with the account password (PBKDF2 + AES-GCM, WebCrypto) in the renderer, `cloud.setPasscodeKey` hands the unwrapped key to main, and main alone seals the list into the workspace's `passcodeVault` and decrypts a passcode to type or copy it (`electron/passcodes/cloudPasscodes.ts`, `cloudCrypto.ts`, the facade in `passcodes/index.ts`). The store's `passcodes` is empty while signed in (local ones move into the account once it's unlocked); only the OS-encrypted key is kept (`cloudPasscodeKey`). The first sync seeds the account's copy before it decides anything (`cloud.seedPasscodes`), so keeping this computer's workspace never overwrites passcodes saved elsewhere.

**Remote lock.** `electron/ipc/security.ts` has two independent lock reasons: the password lock (`lockState`) and `remoteLock` (the account is active on another computer, set by the renderer via `cloud.setRemoteLock` from `decideRemoteLock` in `electron/shared/remoteSession.ts`, which never locks on cached data). `isWorkspaceLocked()` and `SecurityState.locked` are the effective value (either lock); `onLockedChanged` fires when that flips, so service-view suppression and DevTools gating cover both. The remote lock works with security controls off, `unlock-app` never clears it, and the remote lock screen (`lock-screen/RemoteLockScreen.tsx`) shows ahead of the password one. Handlers that refuse "while locked" check the effective value.

### Styling

Tailwind 4 + Catppuccin-style CSS variables defined in `src/index.css` (`--text-primary`, `--panel`, `--border`, …). The app is dark only; there is no light theme. Components mix Tailwind utility classes (e.g. `bg-sidebar`) with inline styles referencing the CSS variables — follow that pattern rather than hardcoding colors.

## Development Guidelines

Act as an expert in TypeScript, Electron, and desktop app development.

### Code Style and Structure

- Write concise, type-safe TypeScript throughout the application.
- Keep the three layers distinct: main process (`electron/`, entry point `main.ts`), preload (`electron/preload.ts`), and renderer (`src/`).
- Organize files by feature, grouping related components, modules, utilities, and styles.
- Clearly separate core application logic from UI components to enhance maintainability and testability.
- **Keep files short.** 250–300 lines is already long for one file. When a file you touch is well past that, split it along its existing seams (one module per responsibility, pure logic and injected scripts in their own modules, a barrel `index.ts` so importers don't change), the way `electron/serviceViews/` and `electron/messengerAutomation/` are split. In the renderer that means sub-components in a lowercase feature folder (`src/components/settings/`, `sidebar/`, `add-service/`, `messenger-automation/`), hooks in `src/hooks/` and pure logic in `src/lib/` with a test. Don't grow a file that's already over the limit. Put new code in a new module instead.

### Naming Conventions

- camelCase for variables and functions (e.g., `isWindowOpen`, `handleUserEvent`).
- PascalCase for classes and React components (e.g., `MainWindow`, `SettingsPanel`).
- Lowercase, hyphenated directory names (e.g., `main-process`, `renderer-components`).

### TypeScript Usage

- TypeScript everywhere: main process, preload, and renderer.
- Strict mode is enabled in both tsconfigs — keep it that way and fix errors rather than suppressing them.
- Avoid `any`; use precise interfaces and type aliases for props, state, and IPC message payloads.
- Leverage modern TypeScript features to improve robustness and readability.

### Performance

- Offload heavy computation from the main process (background processes or workers); never block the main thread.
- Minimize renderer re-renders and lazy-load modules/components that are not immediately required.
- Use Electron's asynchronous APIs and keep IPC payloads small, fast, and secure.
- Optimize resource handling (images, icons, assets) for fast load times and a responsive experience.

### UI and Styling

- The renderer is React 19 with functional components — keep it that way.
- Follow the existing styling convention (Tailwind 4 utilities + CSS variables, see Styling above) so the UI stays consistent; don't introduce a second styling system.
- Ensure the UI scales across different desktop resolutions and window sizes.

### Best Practices

- Follow Electron's security guidelines rigorously: context isolation on, Node integration off in renderers, every view sandboxed (UI view included), and secure IPC patterns (validate inputs in `ipcMain` handlers).
- Use electron-builder (already configured) for packaging and updates; extend it rather than hand-rolling deployment.
- Implement comprehensive error handling: try-catch around fallible main-process work, proper logging, and error boundaries in React where applicable.
- Document non-obvious code and architectural decisions to facilitate future development and debugging.
- Tests are Vitest, in `test/`, one suite per module. Add coverage for pure logic you write or change — that is how `serviceSchema`, `badgeAdapters`, `badgeImage`, and `customIcons` are covered. When the logic worth testing is buried in a module that imports Electron, extract it to a pure module and test that (the pattern `badgeImage.ts` and `customIcons.ts` follow).
- Tests are the only way to verify behaviour here, since the app is never launched (see Commands above). A change to pure logic with no test is unverified.

### Key Conventions

1. Convention over configuration — minimize boilerplate.
2. Prioritize security, performance, and maintainability in every layer.
3. Keep main, preload, and renderer responsibilities clearly separated.
4. Maintain clear documentation for long-term maintenance.
5. Leverage Electron's built-in features and established patterns instead of working around the framework.

## GitHub issues

A bare GitHub issue link from the user is a complete instruction: **fix it, then commit to local `main`.** The issue's title and body are the whole brief — don't ask clarifying questions, don't propose a plan first, don't wait for confirmation. Read the issue (including its comments, which often hold the real detail), implement the fix, update `CHANGELOG.md`, and commit with `Closes #<n>`.

## Commits

- **Commit every change immediately, without asking.** As soon as a change is done and `typecheck`, `lint` and `test` pass, commit it to local `main`. Don't wait to be told, and don't ask "want me to commit?". The only exception is when the user explicitly says not to commit. Keep unrelated changes in separate commits.
- **Commit to local `main`.** Don't create a branch or open a PR unless asked.
- **Never push.** Committing locally is where the work stops. Only run `git push` when the user explicitly asks for it in that message — "commit it", "commit to main", or "push to main" all mean the local commit only. No exceptions, and never `git push origin main` on your own initiative.
- **Commit as Ralph Largo <devlargs@gmail.com>.** Both author and committer must be `Ralph Largo` / `devlargs@gmail.com` (the repo's local `user.name` / `user.email`). Check with `git log -1 --format='%an <%ae> | %cn <%ce>'` and fix any commit that came out under another identity before handing work back.
- **No trailers.** Never add `Co-Authored-By`, `Claude-Session`, or any similar footer.
- **One line, 100 characters max.** The whole message is that single line — no body, no bullets, no explanation of the approach or the cause. The diff carries the detail.
- When the commit fixes a GitHub issue, end that same line with `(closes #<n>)`.

## Releases

Version bumps are `chore: bump version to v0.1.x` commits updating `package.json`. The in-app updater compares `app.getVersion()` against the latest GitHub release tag on `devlargs/largs-hub` and downloads the `.exe` asset, so release tags must be `v<version>` with an NSIS installer attached.
