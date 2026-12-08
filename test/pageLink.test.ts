import { describe, expect, it } from "vitest";
import { copyablePageLink } from "../electron/serviceViews/pageLink";

describe("copyablePageLink", () => {
  it("returns http(s) page addresses", () => {
    expect(copyablePageLink("https://www.messenger.com/t/123456")).toBe(
      "https://www.messenger.com/t/123456",
    );
    expect(copyablePageLink("https://www.reddit.com/r/foo/comments/abc/title/")).toBe(
      "https://www.reddit.com/r/foo/comments/abc/title/",
    );
    expect(copyablePageLink("https://mail.google.com/mail/u/0/#inbox/FMfcg")).toBe(
      "https://mail.google.com/mail/u/0/#inbox/FMfcg",
    );
    expect(copyablePageLink("http://example.com")).toBe("http://example.com/");
  });

  it("rejects empty, non-web and malformed addresses", () => {
    expect(copyablePageLink("")).toBeNull();
    expect(copyablePageLink("about:blank")).toBeNull();
    expect(copyablePageLink("data:text/html,hi")).toBeNull();
    expect(copyablePageLink("file:///C:/x.html")).toBeNull();
    expect(copyablePageLink("not a url")).toBeNull();
  });
});
