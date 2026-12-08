import { describe, expect, it } from "vitest";
import { hasOtherYouTube, isYouTubeUrl } from "../electron/shared/youtube";

describe("isYouTubeUrl", () => {
  it("recognises youtube.com, www and the mobile site", () => {
    expect(isYouTubeUrl("https://www.youtube.com")).toBe(true);
    expect(isYouTubeUrl("https://youtube.com/watch?v=x")).toBe(true);
    expect(isYouTubeUrl("http://m.youtube.com/")).toBe(true);
    expect(isYouTubeUrl("https://WWW.YouTube.com.")).toBe(true);
  });

  it("leaves YouTube Music, look-alikes and junk out", () => {
    expect(isYouTubeUrl("https://music.youtube.com")).toBe(false);
    expect(isYouTubeUrl("https://notyoutube.com")).toBe(false);
    expect(isYouTubeUrl("https://youtube.com.evil.example")).toBe(false);
    expect(isYouTubeUrl("file:///youtube.com")).toBe(false);
    expect(isYouTubeUrl("not a url")).toBe(false);
    expect(isYouTubeUrl(undefined)).toBe(false);
  });
});

describe("hasOtherYouTube", () => {
  const services = [
    { id: "a", url: "https://mail.google.com" },
    { id: "yt", url: "https://www.youtube.com" },
  ];

  it("finds a YouTube service", () => {
    expect(hasOtherYouTube(services)).toBe(true);
    expect(hasOtherYouTube(services.slice(0, 1))).toBe(false);
  });

  it("doesn't count the service being edited", () => {
    expect(hasOtherYouTube(services, "yt")).toBe(false);
    expect(hasOtherYouTube(services, "a")).toBe(true);
  });
});
