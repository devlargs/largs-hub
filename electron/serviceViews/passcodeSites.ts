// Which services a saved passcode belongs with (issue #155). A passcode is
// tied to one service, but a service can be renamed ("Messenger" → "Gitlab"
// to hide it) or added twice, and still be the same website. So a sign-in
// field offers the passcodes of every service that points at the same site as
// this one, or as the page it is showing right now. Pure, so it is unit-tested
// (test/passcodeSites.test.ts).

import { siteOf } from "../shared/site";

/**
 * The services whose passcodes this one offers: itself, plus every service on
 * the same site as its own URL or as the page it is on now (`pageUrl`).
 */
export function servicesOnSameSite(
  services: readonly { id: string; url: string }[],
  serviceId: string,
  pageUrl?: string | null,
): Set<string> {
  const own = services.find((s) => s.id === serviceId);
  const sites = new Set([siteOf(own?.url), siteOf(pageUrl)].filter((s): s is string => s !== null));
  const ids = new Set([serviceId]);
  for (const s of services) {
    const site = siteOf(s.url);
    if (site && sites.has(site)) ids.add(s.id);
  }
  return ids;
}
