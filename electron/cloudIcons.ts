import { customIconFileName } from "./iconCleanup";

// Uploaded service icons travel with the account's workspace (issue #157).
// Each one is a file in userData/custom-icons/ that a service points at with
// "custom:<file>"; without its bytes, another computer has the reference but
// no file, and shows the built-in icon instead.
//
// The workspace carries them as data URLs keyed by file name. File names are
// random UUIDs, so a name always means the same picture and a file that's
// already here never has to be written again.
//
// Pure (no electron or fs) so it can be unit-tested: customIcons.ts reads and
// writes the files, cloudApply.ts writes the ones a workspace brings.

// One icon, base64 included. The cropper makes PNGs of at most 256px, usually
// well under this; bigger ones are scaled down before they go up.
export const MAX_SYNCED_ICON_CHARS = 96_000;
// All icons together, so they leave the rest of the 900 KB document room.
export const MAX_SYNCED_ICONS_CHARS = 450_000;

const FILE_NAME_RE = /^[A-Za-z0-9-]{1,64}\.(png|jpe?g|gif|webp|svg|ico)$/i;
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

const MIME_BY_EXTENSION: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
};

/** The MIME type an icon file is synced as, or null for a name that never syncs. */
export function syncedIconMime(fileName: string): string | null {
  if (!FILE_NAME_RE.test(fileName)) return null;
  const extension = fileName.slice(fileName.lastIndexOf(".") + 1).toLowerCase();
  return MIME_BY_EXTENSION[extension] ?? null;
}

/** The data URL for an icon file's bytes, given as base64. */
export function iconDataUrl(fileName: string, base64: string): string | null {
  const mime = syncedIconMime(fileName);
  return mime ? `data:${mime};base64,${base64}` : null;
}

/** The base64 bytes of a synced icon, or null if it isn't a valid one for that name. */
export function iconBase64(fileName: string, dataUrl: unknown): string | null {
  const mime = syncedIconMime(fileName);
  if (!mime || typeof dataUrl !== "string" || dataUrl.length > MAX_SYNCED_ICON_CHARS) return null;
  const prefix = `data:${mime};base64,`;
  if (!dataUrl.startsWith(prefix)) return null;
  const base64 = dataUrl.slice(prefix.length);
  return BASE64_RE.test(base64) ? base64 : null;
}

/** Every uploaded icon file the services point at, each once, in order. */
export function referencedIconFiles(services: ReadonlyArray<{ icon?: unknown }>): string[] {
  const files: string[] = [];
  for (const service of services) {
    const file = customIconFileName(service.icon);
    if (file && !files.includes(file)) files.push(file);
  }
  return files;
}

/**
 * The icons map from a workspace: valid entries only, within the size limits,
 * and (with `referenced`) only files a service still points at.
 */
export function sanitizeCustomIcons(
  raw: unknown,
  referenced?: readonly string[],
): Record<string, string> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const icons: Record<string, string> = {};
  let total = 0;
  const names = referenced ?? Object.keys(raw).sort();
  for (const name of names) {
    if (!Object.prototype.hasOwnProperty.call(raw, name)) continue;
    const dataUrl = (raw as Record<string, unknown>)[name];
    if (iconBase64(name, dataUrl) === null) continue;
    const size = (dataUrl as string).length;
    if (total + size > MAX_SYNCED_ICONS_CHARS) continue;
    total += size;
    icons[name] = dataUrl as string;
  }
  return icons;
}
