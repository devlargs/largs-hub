import { BrowserWindow, WebContentsView, shell } from "electron";
import path from "path";
import { type DownloadSource, formatDownloadLog } from "./downloadDiagnostics";
// Straight from the module, not the serviceViews barrel: the barrel pulls in
// create.ts, which imports this file.
import { noteViewDownload } from "./serviceViews/loadRecovery";
import { takeMenuDownload } from "./serviceViews/menuDownload";
import { shouldAutoOpen } from "./menuDownloads";
import { store } from "./store";
import { savedFileName, uniqueSavePath } from "./uniqueFilename";
import {
  initDownloadToast,
  noteDownloadCompleted,
  noteDownloadFailed,
  noteDownloadStarted,
} from "./downloadToast";

export {
  closeAllDownloadToasts,
  repositionDownloadToasts,
  setDownloadToastsVisible,
} from "./downloadToast";

// Download handling for service views: per-session "will-download" hook that
// applies the user's download settings. The toast shown on completion lives in
// downloadToast.ts.

interface DownloadDeps {
  getMainWindow(): BrowserWindow | null;
}

let deps: DownloadDeps | null = null;

export function initDownloads(d: DownloadDeps) {
  deps = d;
  initDownloadToast(d.getMainWindow);
}

// Which window a download's webContents belongs to: the service view in the
// main window, or a popup the page opened (shown or still hidden).
function downloadSource(contents: Electron.WebContents): DownloadSource {
  const owner = BrowserWindow.fromWebContents(contents);
  if (!owner) return "unknown";
  if (owner === deps?.getMainWindow()) return "service view";
  return owner.isVisible() ? "popup (visible)" : "popup (hidden)";
}

// Partitions whose persistent session already has the shared download listener.
// Sessions outlive individual views, so re-hooking when a view is recreated
// (URL change, disable→enable) would stack duplicate listeners that each fire
// the post-download side effects again.
const hookedDownloadSessions = new Set<string>();
// Downloads still in flight, counted per partition. Hibernation checks this
// before tearing a view down (issue #76).
const activeDownloads = new Map<string, number>();

/** Whether a service partition has a download in progress. */
export function hasActiveDownload(partition: string): boolean {
  return (activeDownloads.get(partition) ?? 0) > 0;
}

// Apply download folder setting — attach once per persistent session, since
// the session (and this listener) outlives any single view recreation.
export function hookDownloadSession(view: WebContentsView, partition: string) {
  if (hookedDownloadSessions.has(partition)) return;
  hookedDownloadSessions.add(partition);
  view.webContents.session.on("will-download", (_event, item, contents) => {
    console.log(
      formatDownloadLog({
        partition,
        source: downloadSource(contents),
        webContentsId: contents.id,
        pageUrl: contents.getURL(),
        urlChain: item.getURLChain(),
        mimeType: item.getMimeType(),
        filename: item.getFilename(),
        userGesture: item.hasUserGesture(),
        totalBytes: item.getTotalBytes(),
      }),
    );
    // A download link navigates the view without committing a page; without
    // this, showing the service again would reload that URL and download the
    // file again.
    noteViewDownload(contents);
    // Read now: the ledger entry is matched against the start of the chain.
    const menuStarted = takeMenuDownload(contents.id, item.getURLChain());
    activeDownloads.set(partition, (activeDownloads.get(partition) ?? 0) + 1);
    noteDownloadStarted();
    item.once("done", () => {
      const remaining = (activeDownloads.get(partition) ?? 1) - 1;
      if (remaining > 0) activeDownloads.set(partition, remaining);
      else activeDownloads.delete(partition);
    });
    const downloadFolder = store.get("downloadFolder");
    if (downloadFolder) {
      // Never write over a file that's already there — Chromium only handles
      // collisions when it shows its own dialog, which it doesn't do once a
      // save path is set (issue #72).
      item.setSavePath(uniqueSavePath(downloadFolder, item.getFilename()));
    }
    item.on("done", (_e, state) => {
      if (state !== "completed") {
        noteDownloadFailed();
        return;
      }
      const savePath = item.getSavePath();
      const openFolder = store.get("openFolderOnFinish");
      if (openFolder) shell.showItemInFolder(savePath);
      if (store.get("openFileOnFinish")) {
        // Only a file the user started (a click on the page, or a right-click
        // menu download, issue #197), of a type that can't run code, is opened.
        // Anything else is shown in its folder instead, so the user decides
        // whether to open it (issue #120).
        const safe = shouldAutoOpen({
          userGesture: item.hasUserGesture(),
          menuStarted,
          fileName: path.basename(savePath),
          platform: process.platform,
        });
        if (safe) void shell.openPath(savePath);
        else if (!openFolder) shell.showItemInFolder(savePath);
      }
      noteDownloadCompleted(
        savedFileName(savePath, item.getFilename()),
        savePath,
        store.get("downloadAlertOnFinish"),
      );
    });
  });
}
