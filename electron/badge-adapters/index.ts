import { BadgeAdapter } from "./types";
import { gmailAdapter } from "./gmail";
import { whatsappAdapter } from "./whatsapp";
import { messengerAdapter } from "./messenger";
import { slackAdapter } from "./slack";

export type { BadgeAdapter } from "./types";

// Registry of service-specific unread-count adapters. To support a new
// service, add a module here — nothing in main.ts needs to change.
const adapters: BadgeAdapter[] = [gmailAdapter, whatsappAdapter, messengerAdapter, slackAdapter];

// "(N)" at the start of the tab title ("(3) Inbox", "(12) Messenger"): the
// shared convention across Messenger, Discord and most web apps. Only
// the prefix counts, since a bracketed number elsewhere is usually something
// else, like a year in a video title (issue #170). An adapter can add its own
// title format (Gmail's "Inbox (3) - …"). Always tried before adapter logic.
const TITLE_COUNT_RE = /^\s*\((\d+)\)/;

function titlePatterns(adapter: BadgeAdapter | undefined): RegExp[] {
  return adapter?.titleCountPattern
    ? [TITLE_COUNT_RE, adapter.titleCountPattern]
    : [TITLE_COUNT_RE];
}

export function parseTitleCount(title: string, adapter?: BadgeAdapter): number {
  for (const re of titlePatterns(adapter)) {
    const match = title.match(re);
    if (match) return parseInt(match[1], 10);
  }
  return 0;
}

export function findBadgeAdapter(host: string): BadgeAdapter | undefined {
  return adapters.find((a) => a.matches(host));
}

// Builds the script the poller injects into a service page: title extraction
// first (most reliable), then the adapter's targeted selectors, defaulting to
// 0. The title patterns are the ones parseTitleCount uses, embedded as regex
// literals so the page and main can't drift apart. Adapter fragments run in
// their own function scope and return null to fall through.
export function buildPollScript(adapter: BadgeAdapter | undefined): string {
  const patterns = titlePatterns(adapter).map(String).join(", ");
  return `
    (() => {
      for (const re of [${patterns}]) {
        const titleMatch = document.title.match(re);
        if (titleMatch) return parseInt(titleMatch[1], 10);
      }
      ${
        adapter?.pollScript
          ? `
      const adapterCount = (() => { ${adapter.pollScript} })();
      if (typeof adapterCount === "number" && adapterCount > 0) return adapterCount;
      `
          : ""
      }
      return 0;
    })()
  `;
}
