import type { WebContents } from "electron";
import { MenuDownloadLedger } from "../menuDownloads";

// The one ledger for right-click menu downloads; see menuDownloads.ts.
const ledger = new MenuDownloadLedger();

/** Starts a download for a right-click menu item, noting it as user-started. */
export function startMenuDownload(wc: WebContents, url: string): void {
  ledger.note(wc.id, url, Date.now());
  wc.downloadURL(url);
}

/** Whether a starting download came from a right-click menu item (used up once asked). */
export function takeMenuDownload(webContentsId: number, urlChain: readonly string[]): boolean {
  return ledger.take(webContentsId, urlChain, Date.now());
}
