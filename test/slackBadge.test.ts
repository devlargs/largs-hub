import { describe, expect, it } from "vitest";
import { buildPollScript, findBadgeAdapter } from "../electron/badge-adapters";

interface FakeSlack {
  title?: string;
  /** Badge text per channel/DM row; null is a row without a badge. */
  rows?: (string | null)[];
  threads?: string;
  /** A badge on a sidebar link that isn't Threads ("Drafts & sent"). */
  drafts?: string;
  rail?: Record<string, string>;
}

const ROW = ".p-channel_sidebar__channel";
const THREADS = ".p-channel_sidebar__link--all-threads";
const BADGE = ".p-channel_sidebar__badge";

// Answers only the selectors the markup would, so a broadened selector (one
// that would also match the drafts badge) reads the extra badge and fails.
function poll({ title = "Slack", rows = [], threads, drafts, rail = {} }: FakeSlack): unknown {
  const el = (textContent: string) => ({ textContent });
  const rowBadges = rows.filter((text) => text !== null).map(el);
  const threadBadges = threads ? [el(threads)] : [];
  const bySelector: Record<string, { textContent: string }[]> = {
    [`${ROW} ${BADGE}`]: rowBadges,
    [`${THREADS} ${BADGE}`]: threadBadges,
    [BADGE]: [...rowBadges, ...threadBadges, ...(drafts ? [el(drafts)] : [])],
    [ROW]: rows.map((text) => el(text ?? "")),
  };
  for (const [tab, text] of Object.entries(rail)) {
    bySelector[`[data-qa="tab_rail_${tab}_button"] .c-badge`] = [el(text)];
  }
  const querySelectorAll = (selector: string) =>
    selector.split(",").flatMap((part) => bySelector[part.trim()] ?? []);
  const document = {
    title,
    querySelectorAll,
    querySelector: (selector: string) => querySelectorAll(selector)[0] ?? null,
  };
  const script = buildPollScript(findBadgeAdapter("app.slack.com"));
  return new Function("document", `return (${script})`)(document);
}

describe("slack badge adapter", () => {
  it("matches Slack hosts only", () => {
    expect(findBadgeAdapter("app.slack.com")?.name).toBe("Slack");
    expect(findBadgeAdapter("myteam.slack.com")?.name).toBe("Slack");
    expect(findBadgeAdapter("slack.com")?.name).toBe("Slack");
    expect(findBadgeAdapter("notslack.com")).toBeUndefined();
    expect(findBadgeAdapter("slack.com.evil.example")).toBeUndefined();
  });

  it("counts a direct message while another conversation is open", () => {
    const rail = { dms: "1", activity: "1" };
    expect(poll({ title: "Santa (DM) - Team - Slack", rows: [null, "2", null], rail })).toBe(2);
  });

  it("sums channel, direct message and Threads badges", () => {
    expect(poll({ rows: ["1", "2"], threads: "3" })).toBe(6);
  });

  it("reads a capped badge as its number", () => {
    expect(poll({ rows: ["9+", "1"] })).toBe(10);
  });

  it("uses the highest rail badge when the channel list isn't on the page", () => {
    expect(poll({ rail: { dms: "1", activity: "3" } })).toBe(3);
    expect(poll({ rail: { home: "4", dms: "1" } })).toBe(4);
  });

  it("uses the DMs rail badge for unread rows scrolled out of the list", () => {
    expect(poll({ rows: [null], rail: { dms: "2" } })).toBe(2);
  });

  it("ignores the Activity badge while the channel list is on the page", () => {
    expect(poll({ rows: [null], rail: { activity: "1" } })).toBe(0);
  });

  it("ignores drafts and the open conversation's count in the title", () => {
    expect(
      poll({ title: "Ella (DM) - Team - 2 new items - Slack", rows: [null], drafts: "5" }),
    ).toBe(0);
  });

  it("reports 0 when nothing is unread", () => {
    expect(poll({ rows: [null, null] })).toBe(0);
    expect(poll({})).toBe(0);
  });
});
