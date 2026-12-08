import { describe, expect, it } from "vitest";
import {
  PRIVACY_HORIZONTAL_ID,
  PRIVACY_VERTICAL_ID,
  PRIVACY_WATCH_HOOK,
  buildPrivacyScript,
} from "../electron/serviceViews/privacyScripts";

// Runs the privacy script against a stand-in page, to check when the cover
// steps aside for full-screen media and when it stays put.

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const SETTINGS = {
  verticalPercent: 50,
  verticalOpacity: 100,
  horizontalPercent: 30,
  horizontalOpacity: 100,
  pattern: "diagonal",
};

function makeStyle() {
  // Like the real CSSStyleDeclaration, assigning cssText clears display.
  let css = "";
  return {
    display: "",
    get cssText() {
      return css;
    },
    set cssText(value: string) {
      css = value;
      this.display = "";
    },
  };
}

function makePage(hostname: string) {
  const panels = new Map<string, { id: string; style: ReturnType<typeof makeStyle> }>();
  const listeners: Record<string, () => void> = {};
  const state = {
    fullscreen: null as object | null,
    markers: false,
    media: [] as { rect: Rect; visible?: boolean }[],
  };
  const document = {
    get fullscreenElement() {
      return state.fullscreen;
    },
    documentElement: {
      appendChild: (el: { id: string; style: ReturnType<typeof makeStyle> }) =>
        panels.set(el.id, el),
    },
    getElementById: (id: string) => panels.get(id) ?? null,
    createElement: () => ({ id: "", style: makeStyle() }),
    querySelector: () => (state.markers ? {} : null),
    querySelectorAll: () =>
      state.media.map((m) => ({
        getBoundingClientRect: () => m.rect,
        checkVisibility: () => m.visible !== false,
      })),
    addEventListener: (type: string, fn: () => void) => (listeners[type] = fn),
  };
  const window: Record<string, unknown> = {
    innerWidth: 1200,
    innerHeight: 800,
    addEventListener: () => {},
  };
  class MutationObserver {
    observe() {}
  }
  const inject = () =>
    new Function(
      "document",
      "window",
      "location",
      "MutationObserver",
      "setTimeout",
      buildPrivacyScript(SETTINGS),
    )(document, window, { hostname }, MutationObserver, () => 0);
  const check = () => (window[PRIVACY_WATCH_HOOK] as () => void)();
  const hidden = () =>
    [PRIVACY_VERTICAL_ID, PRIVACY_HORIZONTAL_ID].map(
      (id) => panels.get(id)?.style.display === "none",
    );
  const size = (width: number, height: number) => {
    window.innerWidth = width;
    window.innerHeight = height;
  };
  return { state, inject, check, hidden, listeners, size };
}

describe("privacy cover over full-screen media", () => {
  it("covers the page normally", () => {
    const page = makePage("web.whatsapp.com");
    page.state.media = [{ rect: { left: 700, top: 300, width: 330, height: 330 } }];
    page.inject();
    expect(page.hidden()).toEqual([false, false]);
  });

  it("steps aside while WhatsApp's media viewer shows a large centred photo, and comes back", () => {
    const page = makePage("web.whatsapp.com");
    page.inject();
    page.state.media = [{ rect: { left: 430, top: 100, width: 340, height: 600 } }];
    page.check();
    expect(page.hidden()).toEqual([true, true]);
    page.state.media = [];
    page.check();
    expect(page.hidden()).toEqual([false, false]);
  });

  it("steps aside for a wide video in the viewer", () => {
    const page = makePage("web.whatsapp.com");
    page.state.media = [{ rect: { left: 60, top: 150, width: 1080, height: 500 } }];
    page.inject();
    expect(page.hidden()).toEqual([true, true]);
  });

  it("steps aside when the viewer's markers are present", () => {
    const page = makePage("web.whatsapp.com");
    page.state.markers = true;
    page.inject();
    expect(page.hidden()).toEqual([true, true]);
  });

  it("ignores large media off to one side or hidden", () => {
    const page = makePage("web.whatsapp.com");
    page.state.media = [
      { rect: { left: 800, top: 100, width: 380, height: 600 } },
      { rect: { left: 430, top: 100, width: 340, height: 600 }, visible: false },
    ];
    page.inject();
    expect(page.hidden()).toEqual([false, false]);
  });

  it("stays put over chat photos in a small window", () => {
    // A narrow window: WhatsApp scrolls sideways, and a chat photo or link
    // preview is now over half the window wide and roughly centred in it
    const page = makePage("web.whatsapp.com");
    page.size(490, 768);
    page.state.media = [
      { rect: { left: 148, top: 230, width: 282, height: 300 } },
      { rect: { left: 140, top: -260, width: 330, height: 330 } },
    ];
    page.inject();
    expect(page.hidden()).toEqual([false, false]);
  });

  it("ignores a large centred image scrolled off the top of the window", () => {
    const page = makePage("web.whatsapp.com");
    page.state.media = [{ rect: { left: 430, top: -700, width: 340, height: 600 } }];
    page.inject();
    expect(page.hidden()).toEqual([false, false]);
  });

  it("still steps aside for the viewer in a small window", () => {
    const page = makePage("web.whatsapp.com");
    page.size(490, 768);
    page.state.media = [{ rect: { left: 45, top: 90, width: 400, height: 560 } }];
    page.inject();
    expect(page.hidden()).toEqual([true, true]);
  });

  it("leaves other services' large images covered", () => {
    const page = makePage("mail.google.com");
    page.state.media = [{ rect: { left: 430, top: 100, width: 340, height: 600 } }];
    page.state.markers = true;
    page.inject();
    expect(page.hidden()).toEqual([false, false]);
  });

  it("steps aside for browser full screen on any service", () => {
    const page = makePage("www.youtube.com");
    page.inject();
    page.state.fullscreen = {};
    page.listeners.fullscreenchange();
    expect(page.hidden()).toEqual([true, true]);
    page.state.fullscreen = null;
    page.listeners.fullscreenchange();
    expect(page.hidden()).toEqual([false, false]);
  });

  it("keeps the bypass when the cover is re-applied while the viewer is open", () => {
    const page = makePage("web.whatsapp.com");
    page.inject();
    page.state.markers = true;
    page.inject();
    expect(page.hidden()).toEqual([true, true]);
  });
});
