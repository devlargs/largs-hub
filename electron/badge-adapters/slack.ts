import { BadgeAdapter } from "./types";

// Slack never writes a leading "(N)" into its title. It writes "Ella (DM) -
// Workspace - 2 new items - Slack", and that number is only the open
// conversation's, so a message from anyone else isn't in it. The count comes
// from the badges Slack draws itself instead.
//
// Fallback chain for this service:
//   title "(N)" → badges on the sidebar's channel, DM and Threads rows (or the
//   DMs rail badge, if higher) → without a channel list, the highest rail
//   badge → 0
export const slackAdapter: BadgeAdapter = {
  name: "Slack",

  matches: (host) => host === "slack.com" || host.endsWith(".slack.com"),

  pollScript: `
    // Slack caps badges at "9+", which parses as 9
    const read = (el) => parseInt((el && el.textContent) || "", 10) || 0;
    const rail = (tab) =>
      read(document.querySelector('[data-qa="tab_rail_' + tab + '_button"] .c-badge'));

    // The list isn't on the page while Slack shows its DMs or Activity tab.
    // The rail tabs overlap (a DM can be on both), so they are never summed.
    if (!document.querySelector(".p-channel_sidebar__channel")) {
      return Math.max(rail("home"), rail("dms"), rail("activity"), rail("activity-inbox")) || null;
    }

    // Named rows only: links such as "Drafts & sent" carry the same badge class
    let total = 0;
    document
      .querySelectorAll(
        ".p-channel_sidebar__channel .p-channel_sidebar__badge, " +
          ".p-channel_sidebar__link--all-threads .p-channel_sidebar__badge"
      )
      .forEach((el) => {
        total += read(el);
      });

    // The list is virtualized, so an unread DM scrolled out of view has no
    // row. The DMs tab counts conversations, which makes it a floor. Activity
    // is left out: it also holds reactions, which outlive reading the messages.
    return Math.max(total, rail("dms")) || null;
  `,
};
