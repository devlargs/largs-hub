import fs from "fs";
import { nativeImage } from "electron";
import { customIconsDir, resolveCustomIconPath } from "./customIcons";
import {
  iconBase64,
  iconDataUrl,
  MAX_SYNCED_ICON_CHARS,
  referencedIconFiles,
  sanitizeCustomIcons,
  syncedIconMime,
} from "./cloudIcons";

// Reading uploaded icon files into the workspace that goes to the account, and
// writing the ones a workspace from the account brings (issue #157). The rules
// (names, types, sizes) are in cloudIcons.ts.

// File names are random UUIDs, never reused for another picture, so an icon
// read once doesn't have to be read (or scaled down) again.
const readCache = new Map<string, string>();

// Sides tried, largest first, when an icon is too big to sync as it is. The
// sidebar shows icons at well under 64px, so even the smallest stays sharp.
const SHRINK_SIDES = [128, 96, 64];

// PNG and JPEG only: those are the formats nativeImage decodes and re-encodes
// on both Windows and macOS. Anything else too big just doesn't sync.
function shrink(fileName: string, bytes: Buffer): string | null {
  const mime = syncedIconMime(fileName);
  if (mime !== "image/png" && mime !== "image/jpeg") return null;
  const image = nativeImage.createFromBuffer(bytes);
  if (image.isEmpty()) return null;
  const { width, height } = image.getSize();
  for (const side of SHRINK_SIDES) {
    const small = image.resize(
      width >= height ? { width: side, quality: "best" } : { height: side, quality: "best" },
    );
    const out = mime === "image/png" ? small.toPNG() : small.toJPEG(85);
    const dataUrl = iconDataUrl(fileName, out.toString("base64"));
    if (dataUrl && dataUrl.length <= MAX_SYNCED_ICON_CHARS) return dataUrl;
  }
  return null;
}

function readSyncedIcon(fileName: string): string | null {
  const cached = readCache.get(fileName);
  if (cached) return cached;
  const filePath = resolveCustomIconPath(fileName, customIconsDir());
  if (!filePath || !syncedIconMime(fileName)) return null;
  let bytes: Buffer;
  try {
    bytes = fs.readFileSync(filePath);
  } catch {
    return null; // not on this computer (yet)
  }
  let dataUrl = iconDataUrl(fileName, bytes.toString("base64"));
  if (dataUrl && dataUrl.length > MAX_SYNCED_ICON_CHARS) dataUrl = shrink(fileName, bytes);
  if (dataUrl) readCache.set(fileName, dataUrl);
  return dataUrl;
}

/** The icon files these services point at, as the workspace carries them. */
export function exportSyncedIcons(
  services: ReadonlyArray<{ icon?: unknown }>,
): Record<string, string> {
  const files = referencedIconFiles(services);
  const icons: Record<string, string> = {};
  for (const file of files) {
    const dataUrl = readSyncedIcon(file);
    if (dataUrl) icons[file] = dataUrl;
  }
  // The same size limits a workspace coming back is held to
  return sanitizeCustomIcons(icons, files);
}

/**
 * Writes the icon files a workspace from the account brings and this computer
 * doesn't have. One that can't be written is skipped: its service shows the
 * built-in icon until the next sync.
 */
export function writeSyncedIcons(icons: Record<string, string>): void {
  const dir = customIconsDir();
  for (const [fileName, dataUrl] of Object.entries(icons)) {
    const base64 = iconBase64(fileName, dataUrl);
    const filePath = resolveCustomIconPath(fileName, dir);
    if (!base64 || !filePath || fs.existsSync(filePath)) continue;
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(filePath, Buffer.from(base64, "base64"));
      readCache.set(fileName, dataUrl);
    } catch (error) {
      console.warn(`[cloud] Couldn't save the synced icon ${fileName}:`, error);
    }
  }
}
