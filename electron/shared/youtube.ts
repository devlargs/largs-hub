// Which services are YouTube, shared by main (the floating player, the one-
// YouTube rule in serviceList.ts) and the renderer (the Add Service modal).
// Pure: no electron or node imports, since this file is compiled into both
// bundles.

// youtube.com itself, with or without www, and the mobile site. YouTube Music
// (music.youtube.com) is its own app and doesn't count.
const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);

export function isYouTubeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    return YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase().replace(/\.$/, ""));
  } catch {
    return false;
  }
}

/** Whether a service other than `exceptId` (the one being edited) is YouTube. */
export function hasOtherYouTube(services: { id: string; url: string }[], exceptId?: string) {
  return services.some((s) => s.id !== exceptId && isYouTubeUrl(s.url));
}
