// Domain and IPC payload types shared by the main process, the preload bridge
// and the renderer.
//
// These used to be typed out three times over (electron/store.ts,
// electron/preload.ts, src/types.ts) with a note in CLAUDE.md asking readers to
// keep them in step — nothing checked it, so adding a field in one place and
// not the others compiled cleanly and only broke at runtime (issue #82).
//
// Same rules as shared/layout.ts: pure declarations and small predicates only,
// no `electron` or `node:` imports, since this file is compiled into the main
// bundle and pulled into the renderer bundle by Vite.

import type { PrivacyPatternId } from "./privacyPatterns";

export interface AppSettings {
  downloadFolder: string;
  wakeServicesAutomatically: boolean;
  launchAtStartup: boolean;
  openFolderOnFinish: boolean;
  openFileOnFinish: boolean;
  downloadAlertOnFinish: boolean;
  // Minutes an inactive service may idle before its view is hibernated (0 = off)
  hibernateInactiveMinutes: number;
  // Keep running in the tray instead of quitting when the window is closed
  closeToTray: boolean;
  minimizeToTray: boolean;
  // Privacy mode appearance: the vertical cover spans a share of the page
  // height from the top, the horizontal cover a share of the width from the
  // left. Sizes and opacities are 0-100; a size of 0 disables that cover.
  privacyCoverPercent: number;
  privacyOpacity: number;
  privacyHorizontalPercent: number;
  privacyHorizontalOpacity: number;
  // The pattern both covers carry (privacyPatterns.ts), "none" for none
  privacyPattern: PrivacyPatternId;
  // Settings → Developer: DevTools on demand (F12 / Inspect Element)
  debugMode: boolean;
}

// --- Security controls (workspace lock) --------------------------------------

// The update download main is running, if any. The renderer seeds its update
// row from this, so a page that was reloaded or recreated mid-download (the
// window reopened from the macOS Dock, say) shows the download rather than
// offering "Update now" again.
// The answer to an update check. checkFailed means GitHub couldn't be asked or
// didn't answer (offline, an error or rate-limit response, an unreadable
// reply), which must not be shown as "Up to date" (issue #173).
export interface UpdateCheckResult {
  updateAvailable: boolean;
  version?: string;
  /** False when GitHub gave no checksum: offer the release page instead. */
  canInstall?: boolean;
  releaseUrl?: string;
  checkFailed?: boolean;
}

export interface UpdateDownloadState {
  downloading: boolean;
  version: string | null;
  percent: number;
}

// What the renderer is allowed to know about the lock. The stored credential
// never crosses the bridge — only whether one exists.
export interface SecurityState {
  enabled: boolean;
  hasPassword: boolean;
  // Minutes the window may stay minimized before the workspace locks
  lockDelayMinutes: number;
  // The workspace only locks on launch and from the lock button
  autoLockDisabled: boolean;
  // Behind the lock screen for any reason: the master password, or the
  // account being in use on another computer (remoteLock)
  locked: boolean;
  // Set while the account is in use on another computer. Independent of the
  // master password, and works with security controls off.
  remoteLock: RemoteLockInfo | null;
}

export interface SecurityResult {
  ok: boolean;
  // Present when ok is false: a sentence to show under the field
  error?: string;
  // Present when too many wrong passwords have been tried: how long, in ms,
  // until the main process accepts another attempt (issue #111)
  retryAfterMs?: number;
}

// Turning security controls on or off: the outcome, plus the state afterwards
// so the settings page doesn't need a second round-trip.
export interface SecurityUpdate extends SecurityResult {
  state: SecurityState;
}

export type InternalServiceType = "notion-notes";

export function isInternalService(service: { type?: string } | null | undefined): boolean {
  return service?.type === "notion-notes";
}

// The Todo service is the tasks web app (the devlargs/tasks repo), hosted as an
// ordinary web service so it's only ever changed in one place.
export const TASKS_URL = "https://tasks.ralphlargo.com";

// Whether a service is the Todo service, told apart by the host it loads. It's
// a task list with no sound, no notifications and nothing private to hide, so
// the per-service Sound, Notifications, Blur when inactive and Privacy mode
// switches don't apply to it.
export function isTasksService(service: { url?: string } | null | undefined): boolean {
  if (!service?.url) return false;
  try {
    return new URL(service.url).hostname === new URL(TASKS_URL).hostname;
  } catch {
    return false;
  }
}

// Whether a service's unread count should be shown anywhere: the sidebar
// badge, the tray menu and the taskbar / Dock total. A disabled service has no
// live page, so any count it had is stale; one with Notifications switched off
// has asked not to be counted, and a hidden one is meant to be out of sight.
export function showsUnreadBadge(
  service:
    { enabled?: boolean; notificationsEnabled?: boolean; hidden?: boolean } | null | undefined,
): boolean {
  return (
    !!service &&
    service.enabled !== false &&
    service.notificationsEnabled !== false &&
    service.hidden !== true
  );
}

export interface Service {
  id: string;
  name: string;
  url: string;
  icon: string;
  color: string;
  notificationCount: number;
  muted?: boolean;
  enabled?: boolean;
  // Left out of the sidebar and listed in Settings → Privacy instead. Unlike
  // disabling, the view keeps running; only its unread count stops showing.
  hidden?: boolean;
  notificationsEnabled?: boolean;
  blurWhenInactive?: boolean;
  // Covers the top half of the service page so only the bottom 50% is visible
  privacyMode?: boolean;
  // Camera and Microphone switches. Unset means the default: on for services
  // with calls (Messenger, WhatsApp, Slack, ...), off otherwise —
  // isDeviceAllowed in electron/servicePermissions.ts.
  cameraAllowed?: boolean;
  microphoneAllowed?: boolean;
  // Internal services render as React pages instead of getting a
  // WebContentsView in the main process. The only one left is "notion-notes",
  // which is retired (the Note Taker was replaced by Todo) and only renders a
  // migration notice.
  type?: InternalServiceType;
}

export type TaskSpec =
  | { type: "sendChat"; message: string; time: string }
  | { type: "sendChatInterval"; message: string; fromSec: number; toSec: number }
  | { type: "sendChatMessage"; message: string }
  | { type: "sendEmoji"; emoji: string; fromSec: number; toSec: number; maxLength: number }
  | { type: "sendRandomFromList"; name: string; messages: string[]; fromSec: number; toSec: number }
  | { type: "startCallCycle"; fromSec: number; toSec: number; ringSeconds: number };

// --- Saved message lists (Messenger "Random list" automation) ---------------

export interface MessageListGroup {
  id: string;
  name: string;
  messages: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ListGroupsResult {
  ok: boolean;
  error?: string;
  groups: MessageListGroup[];
}

export interface AutomationTask {
  id: string;
  serviceId: string;
  spec: TaskSpec;
  status: "scheduled" | "running";
  nextFireAt: number | null;
  fireCount: number;
  lastResult?: string;
  createdAt: number;
}

export interface StartResult {
  ok: boolean;
  error?: string;
  tasks: AutomationTask[];
}

// The Messenger automation panel's last-used settings for one service, restored
// the next time the panel opens. Numbers stay strings, the way the form's
// inputs hold them; main only checks their shape (automationPrefs.ts). The
// message text isn't kept: it's content, not a setting, and the panel clears
// it after each send. Every field is optional, so a stored value that fails
// the check is simply dropped and the form's default shows instead.
export interface AutomationPrefs {
  type?: TaskSpec["type"];
  time?: string;
  fromSec?: string;
  toSec?: string;
  emoji?: string;
  maxLength?: string;
  ringSeconds?: string;
  // The chosen Random list, by id; resolved against the saved lists on load
  listGroupId?: string;
  autoStopMinutes?: string;
}

export interface AutoStopState {
  serviceId: string;
  minutes: number;
  expiresAt: number;
}

export interface AutoStopResult {
  ok: boolean;
  error?: string;
  autoStop: AutoStopState | null;
}

export interface AutoStopUpdate {
  serviceId: string;
  autoStop: AutoStopState | null;
  // True when this push follows an expired auto-stop clearing the task list.
  fired: boolean;
}

// Why a call cycle cancelled itself: the other person reacted in the thread.
export type NoticeReason = "replied" | "seen" | "typing";

// --- Saved passcodes ---------------------------------------------------------

// A saved passcode as the renderer sees it. The passcode itself never crosses
// the bridge back out: main encrypts it with the OS (safeStorage) and only
// decrypts it to type it into a page or put it on the clipboard.
export interface Passcode {
  id: string;
  label: string;
  // "" when the entry has no username
  username: string;
  // The service it's offered in first, or null for every service
  serviceId: string | null;
  createdAt: number;
  updatedAt: number;
}

// What Settings sends to add or edit one. `secret` is required when adding;
// leaving it out (or blank) when editing keeps the saved passcode.
export interface PasscodeDraft {
  id?: string;
  label: string;
  username: string;
  serviceId: string | null;
  secret?: string;
}

export interface PasscodesResult {
  ok: boolean;
  error?: string;
  // False when passcodes can't be saved right now: the OS can't encrypt (no
  // keychain / DPAPI), or, signed in, they aren't unlocked yet
  available: boolean;
  passcodes: Passcode[];
  // Signed in, where the passcodes live: the account. Absent when signed out.
  //   ready            unlocked on this computer
  //   needs-password   the account password is needed to unlock them here
  //   waiting          not synced with the account yet
  account?: PasscodeAccountState;
}

export type PasscodeAccountState = "ready" | "needs-password" | "waiting";

// Signed in, passcodes are kept in the account, end to end encrypted: a random
// key encrypts them, and that key is stored in the account only wrapped by a
// key derived from the account password (PBKDF2), so neither Firebase nor
// anyone with the database can read them. Everything is base64.
export interface CloudPasscodeKeyring {
  v: 1;
  salt: string;
  iterations: number;
  // AES-GCM nonce and the wrapped key (ciphertext + tag)
  iv: string;
  wrappedKey: string;
}

export interface CloudPasscodeVault {
  keyring: CloudPasscodeKeyring;
  // The passcode list, AES-256-GCM under the unwrapped key: nonce, ciphertext, tag
  data: string;
}

// The unwrapped key going to main, which alone encrypts and decrypts with it
export interface CloudPasscodeKeyPayload {
  key: string;
  keyring: CloudPasscodeKeyring;
  // The account's passcodes were encrypted under a password that has since
  // been reset, so they're unreadable: start an empty list under this key
  startOver?: boolean;
}

export type CloudPasscodeKeyResult = { ok: true } | { ok: false; error: string };

// --- Accounts and cloud sync -------------------------------------------------

// This computer, as the account's session doc and the lock screen name it.
export interface CloudDeviceInfo {
  // Generated once per install (store key cloudDeviceId), never changed
  deviceId: string;
  deviceName: string;
  // process.platform: "win32", "darwin", "linux"
  platform: string;
  // Started by the OS at sign-in rather than by the user. Such a launch never
  // takes the session from another computer (cloudSync.ts).
  wasLaunchedAtLogin: boolean;
}

// The account is in use on another computer, so this one is locked.
export interface RemoteLockInfo {
  deviceName: string;
  platform: string;
  since: number;
}

// The workspace lock's password as stored: a salted scrypt hash, never the
// password itself (electron/masterPassword.ts). Here because it syncs.
export interface MasterPasswordCredential {
  algorithm: "scrypt";
  // Hex-encoded, one per credential, so two identical passwords hash differently
  salt: string;
  hash: string;
  keyLength: number;
  cost: number;
  blockSize: number;
  parallelization: number;
}

// The window's size, without its position: a position on one computer's
// screens can be off-screen on another's.
export interface CloudWindowSize {
  width: number;
  height: number;
}

// The part of the workspace that follows the account between computers: the
// services and the settings. Plain JSON (no Firestore types), so main can
// build, check and apply it. What's left out, and why, is listed in
// electron/cloudWorkspace.ts.
export interface CloudWorkspace {
  schemaVersion: 1;
  services: Service[];
  wakeServicesAutomatically: boolean;
  openFolderOnFinish: boolean;
  openFileOnFinish: boolean;
  downloadAlertOnFinish: boolean;
  hibernateInactiveMinutes: number;
  closeToTray: boolean;
  minimizeToTray: boolean;
  privacyCoverPercent: number;
  privacyOpacity: number;
  privacyHorizontalPercent: number;
  privacyHorizontalOpacity: number;
  privacyPattern: PrivacyPatternId;
  serviceZoom: Record<string, number>;
  messageListGroups: MessageListGroup[];
  recentEmojis: string[];
  automationPrefs: Record<string, AutomationPrefs>;
  lockDelayMinutes: number;
  autoLockDisabled: boolean;
  securityControlsEnabled: boolean;
  masterPasswordCredential: MasterPasswordCredential | null;
  launchAtStartup: boolean;
  debugMode: boolean;
  windowMaximized: boolean;
  windowSize: CloudWindowSize;
  // The download folder as a path under the home folder, "/"-separated, so it
  // means the same on Windows and macOS. "" is the system default; null is a
  // folder outside the home folder, which each computer keeps for itself.
  downloadFolderInHome: string | null;
  // Scheduled automation. Only the computer that has the session runs it
  // (electron/automationGate.ts).
  automationTasks: AutomationTask[];
  automationAutoStops: AutoStopState[];
  // Saved passcodes, end to end encrypted (null: none saved with the account)
  passcodeVault: CloudPasscodeVault | null;
  // Uploaded service icons as data URLs, keyed by their file name in
  // custom-icons/, so a "custom:<file>" icon shows on every computer
  // (electron/cloudIcons.ts). Only files a service points at.
  customIcons: Record<string, string>;
}

export type CloudWorkspaceKey = Exclude<keyof CloudWorkspace, "schemaVersion">;

// The workspace as main reads it, with its fingerprint (cloudWorkspace.ts)
export interface CloudWorkspaceExport {
  workspace: CloudWorkspace;
  fingerprint: string;
}

export type CloudApplyResult = { ok: true; fingerprint: string } | { ok: false; error: string };

// The users/{uid} doc's fields other than the Firestore timestamp, which only
// the renderer knows about (src/lib/cloudSync.ts wraps this).
export interface CloudWorkspaceDocFields {
  schemaVersion: 1;
  workspace: CloudWorkspace;
  updatedByDeviceId: string;
  updatedByDeviceName: string;
}

// The sessions/{uid} doc's fields other than claimedAt (a Firestore timestamp)
export interface CloudSessionDocFields {
  activeDeviceId: string | null;
  activeDeviceName: string;
  activePlatform: string;
}
