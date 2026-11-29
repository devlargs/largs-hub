import { describe, expect, it } from "vitest";
import { siteOf } from "../electron/shared/site";
import { servicesOnSameSite } from "../electron/serviceViews/passcodeSites";

describe("siteOf", () => {
  it("reduces a host to its site", () => {
    expect(siteOf("https://www.messenger.com/")).toBe("messenger.com");
    expect(siteOf("https://mail.google.com/mail/u/0")).toBe("google.com");
    expect(siteOf("https://accounts.google.com/signin")).toBe("google.com");
    expect(siteOf("https://WEB.WhatsApp.com.")).toBe("whatsapp.com");
  });

  it("keeps three labels under a country's second level", () => {
    expect(siteOf("https://www.bbc.co.uk/")).toBe("bbc.co.uk");
    expect(siteOf("https://shop.example.com.au")).toBe("example.com.au");
    expect(siteOf("https://example.io")).toBe("example.io");
  });

  it("treats IPs and single-label hosts as their own site", () => {
    expect(siteOf("http://192.168.1.10:8080/")).toBe("192.168.1.10");
    expect(siteOf("http://localhost:3000")).toBe("localhost");
  });

  it("returns null for anything that isn't a web page", () => {
    expect(siteOf("")).toBeNull();
    expect(siteOf(null)).toBeNull();
    expect(siteOf("not a url")).toBeNull();
    expect(siteOf("file:///C:/x.html")).toBeNull();
    expect(siteOf("about:blank")).toBeNull();
  });
});

describe("servicesOnSameSite", () => {
  const services = [
    { id: "messenger", url: "https://www.messenger.com" },
    { id: "gitlab", url: "https://messenger.com/" }, // renamed Messenger
    { id: "messenger-2", url: "https://www.messenger.com/t/123" },
    { id: "gmail", url: "https://mail.google.com" },
    { id: "real-gitlab", url: "https://gitlab.com" },
  ];

  it("includes every service on the same site, whatever its name", () => {
    expect([...servicesOnSameSite(services, "messenger")].sort()).toEqual([
      "gitlab",
      "messenger",
      "messenger-2",
    ]);
  });

  it("adds the services on the site of the page being shown", () => {
    const ids = servicesOnSameSite(services, "real-gitlab", "https://accounts.google.com/x");
    expect([...ids].sort()).toEqual(["gmail", "real-gitlab"]);
  });

  it("always includes the service itself", () => {
    expect([...servicesOnSameSite(services, "gone")]).toEqual(["gone"]);
    expect([...servicesOnSameSite([{ id: "x", url: "bad" }], "x")]).toEqual(["x"]);
  });
});
