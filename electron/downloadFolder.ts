import fs from "fs";

// Where a download goes when it starts (issue #198). A chosen folder that was
// deleted, renamed, or lives on a drive/volume that is no longer connected
// (an unplugged USB letter on Windows, an ejected /Volumes/... on macOS) used
// to be used as is, so Chromium failed the download with nothing shown.

export interface DownloadFolderDeps {
  /** The stored `downloadFolder` setting; "" means "ask with a save dialog". */
  stored: string;
  isDirectory(folder: string): boolean;
  /** Native folder picker; the missing folder is passed for its message. */
  pickFolder(missingFolder: string): string | null;
  saveFolder(folder: string): void;
}

export interface DownloadFolderChoice {
  /** Folder to save into, or null to let Chromium's save dialog ask. */
  folder: string | null;
  /** The stored folder couldn't be found (so the save dialog says so). */
  missing: boolean;
}

export function resolveDownloadFolder(d: DownloadFolderDeps): DownloadFolderChoice {
  if (!d.stored) return { folder: null, missing: false };
  if (d.isDirectory(d.stored)) return { folder: d.stored, missing: false };
  const picked = d.pickFolder(d.stored);
  if (!picked) return { folder: null, missing: true };
  d.saveFolder(picked);
  return { folder: picked, missing: true };
}

/** A missing path, a missing drive, or a file at that path all count as "no". */
export function isExistingDirectory(folder: string): boolean {
  try {
    return fs.statSync(folder).isDirectory();
  } catch {
    return false;
  }
}
