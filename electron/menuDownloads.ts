import { isSafeToAutoOpen } from "./autoOpenPolicy";

// Downloads started from the app's own right-click menu ("Save Image",
// "Download File", "Download Video") go through webContents.downloadURL() in
// main, where there is no page user gesture, so Chromium reports
// hasUserGesture() false for them. This ledger remembers which downloads the
// menu asked for, so "Open file on finish" can treat them as user-started
// (issue #197). Only main adds entries, so a page can't make its own download
// count. Pure: no Electron imports, so it's unit-tested.

/** How long a menu click waits for its download to start before it's forgotten. */
export const MENU_DOWNLOAD_TTL_MS = 60_000;

interface Entry {
  webContentsId: number;
  url: string;
  at: number;
}

function normalize(url: string): string {
  try {
    return new URL(url).href;
  } catch {
    return url;
  }
}

export class MenuDownloadLedger {
  private entries: Entry[] = [];

  /** Records that the menu asked `webContentsId` to download `url`. */
  note(webContentsId: number, url: string, now: number): void {
    this.prune(now);
    this.entries.push({ webContentsId, url: normalize(url), at: now });
  }

  /**
   * Whether a download on `webContentsId` whose redirect chain is `urlChain`
   * was started from the menu. A match is used up, so it counts once.
   */
  take(webContentsId: number, urlChain: readonly string[], now: number): boolean {
    this.prune(now);
    if (urlChain.length === 0) return false;
    const first = normalize(urlChain[0]);
    const i = this.entries.findIndex((e) => e.webContentsId === webContentsId && e.url === first);
    if (i < 0) return false;
    this.entries.splice(i, 1);
    return true;
  }

  private prune(now: number): void {
    this.entries = this.entries.filter((e) => now - e.at <= MENU_DOWNLOAD_TTL_MS);
  }
}

export interface AutoOpenInput {
  /** Chromium's DownloadItem.hasUserGesture(). */
  userGesture: boolean;
  /** Started from the app's right-click menu. */
  menuStarted: boolean;
  fileName: string;
  platform: NodeJS.Platform;
}

/** Whether "Open file on finish" may open this finished download. */
export function shouldAutoOpen(input: AutoOpenInput): boolean {
  return (
    (input.userGesture || input.menuStarted) && isSafeToAutoOpen(input.fileName, input.platform)
  );
}
