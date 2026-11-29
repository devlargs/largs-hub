import Store from "electron-store";
import { migrateLegacyServiceShape } from "./serviceSchema";
import { MessageListGroup } from "./messageLists";
import type { MasterPasswordCredential } from "./masterPassword";
import type { ThrottleState } from "./lockPolicy";
import type {
  AutoStopState,
  AutomationPrefs,
  AutomationTask,
  CloudPasscodeKeyring,
  Service,
} from "./shared/types";
import type { StoredPasscode } from "./passcodes/vault";
import { DEFAULT_PRIVACY_PATTERN, type PrivacyPatternId } from "./shared/privacyPatterns";

// Persistent app state (electron-store) and the shapes stored in it.
// The Service interface is intentionally duplicated in preload.ts and
// src/types.ts — the three layers must stay in sync (see CLAUDE.md).

// Service and the internal-service predicate are shared with the preload
// bridge and the renderer (shared/types.ts); re-exported here so the many
// existing `from "./store"` imports keep working.
export type { InternalServiceType, Service } from "./shared/types";
export { isInternalService } from "./shared/types";

export interface StoreSchema {
  services: Service[];
  windowBounds: { width: number; height: number; x?: number; y?: number };
  // Whether the window was maximized when it was last closed. Without this the
  // window maximized on every launch, so an auto-update relaunch threw away
  // whatever size the user had it at (issue #92).
  windowMaximized: boolean;
  // The service shown when the app was last used, reopened on launch instead
  // of always landing on the Welcome screen (issue #89)
  lastActiveServiceId: string | null;
  // The service the user last signed in to Google from. A new service starts
  // with that service's Google login (googleLoginShare.ts).
  lastGoogleSignInServiceId: string | null;
  downloadFolder: string;
  wakeServicesAutomatically: boolean;
  launchAtStartup: boolean;
  openFolderOnFinish: boolean;
  openFileOnFinish: boolean;
  downloadAlertOnFinish: boolean;
  // Minutes an inactive service view may sit idle before it's torn down to
  // reclaim its renderer process (0 = never hibernate). Session state survives
  // in the persist: partition, so the view reloads on next click.
  hibernateInactiveMinutes: number;
  // Privacy mode appearance (applies to every service with privacyMode on):
  // the vertical cover spans a share of the page height from the top, the
  // horizontal cover a share of the page width from the left. Sizes and
  // opacities are 0-100; a size of 0 disables that cover.
  privacyCoverPercent: number;
  privacyOpacity: number;
  privacyHorizontalPercent: number;
  privacyHorizontalOpacity: number;
  // The faint pattern both covers carry ("none" for a plain cover)
  privacyPattern: PrivacyPatternId;
  // Settings → Developer: lets DevTools be opened in a packaged build, while
  // the workspace is unlocked (devTools.ts)
  debugMode: boolean;
  // Per-service zoom factor, keyed by service id. Re-applied whenever the
  // service view is created so a zoom survives hibernation and restarts.
  serviceZoom: Record<string, number>;
  // Saved message lists for the Messenger "Random list" automation. Global,
  // not per-service, so a list can be used with any Messenger account.
  // sanitizeMessageListGroup lives in messageLists.ts rather than beside
  // sanitizeService below, so it can be unit-tested without an Electron runtime.
  messageListGroups: MessageListGroup[];
  // Emojis most recently used to start an emoji burst, newest first — the
  // "Recent" pane in the Messenger automation panel.
  recentEmojis: string[];
  // Tray behaviour. Both off by default, so closing the window still quits the
  // app exactly as it did before unless asked otherwise (issue #90).
  closeToTray: boolean;
  minimizeToTray: boolean;
  // Messenger automation tasks and armed auto-stops, so a scheduled send can
  // outlive the process that armed it (issue #75).
  automationTasks: AutomationTask[];
  automationAutoStops: AutoStopState[];
  // The Messenger automation panel's last-used settings, by service id, so it
  // reopens where it was left (ipc/automationPrefs.ts)
  automationPrefs: Record<string, AutomationPrefs>;
  // Security controls (issue #102): the workspace lock. The credential is a
  // salted scrypt hash, never the password itself — but electron-store writes
  // plain JSON, so this is a screen lock against casual access, not encryption.
  // Switching the toggle off deliberately keeps the credential, so turning it
  // back on doesn't ask for a new password.
  securityControlsEnabled: boolean;
  masterPasswordCredential: MasterPasswordCredential | null;
  // Minutes the window may sit minimized before the workspace locks
  lockDelayMinutes: number;
  // "Don't lock automatically": no minimized countdown, no lock with the OS
  autoLockDisabled: boolean;
  // Wrong-password throttle (issue #111), stored so a relaunch doesn't reset it
  unlockThrottle: ThrottleState;
  // Settings → Passcodes. Each passcode is encrypted ("enc:<base64>", by
  // passcodes/localCrypto.ts); the label and username are plain. Only passcodes/ reads
  // or writes it.
  passcodes: StoredPasscode[];
  // Cloud sync: this install's id in the account's session doc, generated on
  // first use and never changed (ipc/cloud.ts). Never synced itself.
  cloudDeviceId: string;
  // The account signed in on this computer ("" for none), as the renderer
  // last reported it. Read at launch, before the renderer is up: a signed-in
  // computer waits to sync before running automation (automationGate.ts).
  cloudAccountUid: string;
  // Signed in, the account's passcode key, so a restart doesn't ask for the
  // account password again. Encrypted by passcodes/localCrypto.ts and never
  // synced; dropped on sign-out (passcodes/index.ts). The passcodes themselves
  // are never on disk while signed in.
  cloudPasscodeKey: { uid: string; key: string; keyring: CloudPasscodeKeyring } | null;
  // macOS only: the key passcodes are encrypted with on this computer (base64,
  // passcodes/localCrypto.ts), in place of the Keychain, which made the app ask
  // for the login password after every update. "" until first needed. Never
  // synced.
  localPasscodeKey: string;
}

export const store = new Store<StoreSchema>({
  defaults: {
    services: [],
    windowBounds: { width: 1200, height: 800 },
    windowMaximized: true,
    lastActiveServiceId: null,
    lastGoogleSignInServiceId: null,
    downloadFolder: "",
    wakeServicesAutomatically: true,
    launchAtStartup: false,
    openFolderOnFinish: true,
    openFileOnFinish: false,
    downloadAlertOnFinish: true,
    hibernateInactiveMinutes: 0,
    privacyCoverPercent: 50,
    privacyOpacity: 100,
    privacyHorizontalPercent: 0,
    privacyHorizontalOpacity: 100,
    privacyPattern: DEFAULT_PRIVACY_PATTERN,
    debugMode: false,
    serviceZoom: {},
    messageListGroups: [],
    recentEmojis: [],
    closeToTray: false,
    minimizeToTray: false,
    automationTasks: [],
    automationAutoStops: [],
    automationPrefs: {},
    securityControlsEnabled: false,
    masterPasswordCredential: null,
    lockDelayMinutes: 10,
    autoLockDisabled: false,
    unlockThrottle: { failures: 0, blockedUntil: null },
    passcodes: [],
    cloudDeviceId: "",
    cloudAccountUid: "",
    cloudPasscodeKey: null,
    localPasscodeKey: "",
  },
});

// One-time cleanup: the Notion Note Taker was replaced by the Todo
// service, so its stored configs (which hold an encrypted integration token)
// are dead weight. Nothing reads the key any more — drop it on first launch.
const legacyStore = store as unknown as {
  has(key: string): boolean;
  get(key: string): unknown;
  set(key: string, value: unknown): void;
  delete(key: string): void;
};
if (legacyStore.has("notionNotes")) {
  legacyStore.delete("notionNotes");
}
// Same for the GitHub token Report an issue used (Settings → GitHub), removed
// with that feature: an encrypted credential nothing reads any more.
if (legacyStore.has("githubToken")) {
  legacyStore.delete("githubToken");
}

// One-time migration: stored services may still carry `type: "pomodoro"` or
// `type: "todo"`. Nothing reads either type any more — the Todo service is now
// the tasks web app — so until they are rewritten with its URL they have no
// page to show. This runs at module load, before main.ts touches the store, so
// every later reader — including the get-services IPC handler, which returns
// the stored list as-is — sees the migrated shape.
const storedServices = store.get("services") as unknown[];
if (Array.isArray(storedServices)) {
  const migratedServices = storedServices.map(migrateLegacyServiceShape);
  // migrateLegacyServiceShape hands back the same object when there is nothing
  // to do, so an identity check is enough to avoid a pointless disk write.
  if (migratedServices.some((service, i) => service !== storedServices[i])) {
    store.set("services", migratedServices as Service[]);
  }
}

// The built-in Todo list is gone: the Todo service now loads the tasks web app,
// which reads and writes the Notion database directly. Its local task copies
// and stored Notion connections (an encrypted integration token) are dead
// weight — drop them, along with the Pomodoro-era keys they replaced and the
// old focus timer's settings.
for (const key of [
  "todoTasks",
  "todoNotion",
  "pomodoroTasks",
  "pomodoroNotion",
  "pomodoroFocusMinutes",
  "pomodoroBreakMinutes",
  "pomodoroTimer",
  // The light theme and its toggle were removed; the app is dark only.
  "theme",
]) {
  if (legacyStore.has(key)) legacyStore.delete(key);
}

// Shape validation lives in serviceSchema.ts (pure, unit-tested); re-exported
// here so existing `from "./store"` imports keep working.
export { isSafeServiceUrl, migrateLegacyServiceShape, sanitizeService } from "./serviceSchema";
