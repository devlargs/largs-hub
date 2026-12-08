import { describe, expect, it } from "vitest";
import { MenuDownloadLedger, shouldAutoOpen } from "../electron/menuDownloads";

describe("MenuDownloadLedger", () => {
  it("matches a download the menu started on the same webContents", () => {
    const ledger = new MenuDownloadLedger();
    ledger.note(7, "https://i.redd.it/photo.png", 1000);
    expect(ledger.take(7, ["https://i.redd.it/photo.png"], 2000)).toBe(true);
  });

  it("is single-use", () => {
    const ledger = new MenuDownloadLedger();
    ledger.note(7, "https://example.com/a.pdf", 0);
    expect(ledger.take(7, ["https://example.com/a.pdf"], 1)).toBe(true);
    expect(ledger.take(7, ["https://example.com/a.pdf"], 2)).toBe(false);
  });

  it("matches on the first URL of a redirect chain, after normalisation", () => {
    const ledger = new MenuDownloadLedger();
    ledger.note(3, "HTTPS://Example.com", 0);
    expect(ledger.take(3, ["https://example.com/", "https://cdn.example.com/x.pdf"], 5)).toBe(true);
  });

  it("ignores another webContents, another URL, or a stale note", () => {
    const ledger = new MenuDownloadLedger();
    ledger.note(1, "https://example.com/a.pdf", 0);
    expect(ledger.take(2, ["https://example.com/a.pdf"], 1)).toBe(false);
    expect(ledger.take(1, ["https://example.com/b.pdf"], 1)).toBe(false);
    expect(ledger.take(1, ["https://example.com/a.pdf"], 60_001)).toBe(false);
  });

  it("does not match an empty chain or an unparseable note", () => {
    const ledger = new MenuDownloadLedger();
    ledger.note(1, "not a url", 0);
    expect(ledger.take(1, [], 1)).toBe(false);
    expect(ledger.take(1, ["not a url"], 1)).toBe(true);
  });
});

describe("shouldAutoOpen", () => {
  for (const platform of ["win32", "darwin"] as NodeJS.Platform[]) {
    it(`opens a safe file started from the right-click menu on ${platform}`, () => {
      expect(
        shouldAutoOpen({ userGesture: false, menuStarted: true, fileName: "photo.png", platform }),
      ).toBe(true);
    });

    it(`opens a safe file the user clicked on ${platform}`, () => {
      expect(
        shouldAutoOpen({ userGesture: true, menuStarted: false, fileName: "a.PDF", platform }),
      ).toBe(true);
    });

    it(`never opens an unsafe type from the menu on ${platform}`, () => {
      expect(
        shouldAutoOpen({ userGesture: true, menuStarted: true, fileName: "setup.exe", platform }),
      ).toBe(false);
    });

    it(`does not open a download nobody started on ${platform}`, () => {
      expect(
        shouldAutoOpen({ userGesture: false, menuStarted: false, fileName: "photo.jpg", platform }),
      ).toBe(false);
    });
  }
});
