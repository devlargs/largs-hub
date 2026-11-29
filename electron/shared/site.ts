// The site a service's URL belongs to, shared by main (which passcodes a
// sign-in field offers, serviceViews/passcodeSites.ts) and the renderer (the
// site shown next to each service in Settings → Passcodes). Pure: no electron
// or node imports, since this file is compiled into both bundles.

// Two-letter country codes that sell names one level down (example.co.uk,
// example.com.au), so the site is the last three labels, not the last two.
const SECOND_LEVEL = new Set(["co", "com", "net", "org", "gov", "edu", "ac", "or", "ne", "go"]);

/** The site a URL belongs to ("www.messenger.com" → "messenger.com"), or null. */
export function siteOf(url: string | null | undefined): string | null {
  if (!url) return null;
  let host: string;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return null;
  }
  if (!host) return null;
  // An IP address or a single-label host (localhost) is its own site
  if (/^[\d.]+$/.test(host) || host.includes(":") || !host.includes(".")) return host;
  const labels = host.split(".");
  const keep =
    labels.length >= 3 &&
    labels[labels.length - 1].length === 2 &&
    SECOND_LEVEL.has(labels[labels.length - 2])
      ? 3
      : 2;
  return labels.slice(-keep).join(".");
}
