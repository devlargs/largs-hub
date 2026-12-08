import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Service } from "../electron/shared/types";
import { initServiceViews, isVideoFloating, viewState } from "../electron/serviceViews/state";
import * as visibility from "../electron/serviceViews/visibility";
import { setFindBarOpen } from "../electron/serviceViews/layout";
import { EXIT_FLOAT_SCRIPT } from "../electron/serviceViews/floatingVideoScript";
import { SIDEBAR_WIDTH, TITLEBAR_HEIGHT } from "../electron/shared/layout";

// The in-app floating YouTube player (serviceViews/floatingVideo.ts) driven
// through the real switching glue (visibility.ts) with fake views and a fake
// window: the YouTube view becomes a small player that stays inside the
// service pane, above the active service, hidden under dialogs.

const { storeData, created } = vi.hoisted(() => ({
  storeData: { services: [] as Service[], wakeServicesAutomatically: false },
  created: new Map<string, FakeView>(),
}));

vi.mock("../electron/store", () => ({
  store: { get: (key: keyof typeof storeData) => storeData[key] },
  isInternalService: () => false,
}));
vi.mock("../electron/notificationCounts", () => ({ clearNotificationCount: vi.fn() }));
vi.mock("../electron/messengerAutomation", () => ({ hasAutomationForService: () => false }));

interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface FakeView {
  visible: boolean;
  bounds: Bounds;
  radius: number;
  setVisible: (v: boolean) => void;
  setBounds: (b: Bounds) => void;
  setBorderRadius: (r: number) => void;
  webContents: {
    url: string;
    consoleHandler?: (details: { message: string }) => void;
    isolated: string[];
    floatResult: unknown;
    focus: () => void;
    close: () => void;
    isDestroyed: () => boolean;
    isCurrentlyAudible: () => boolean;
    getURL: () => string;
    getZoomFactor: () => number;
    executeJavaScript: () => Promise<unknown>;
    executeJavaScriptInIsolatedWorld: (id: number, s: { code: string }[]) => Promise<unknown>;
    setBackgroundThrottling: () => void;
    setAudioMuted: () => void;
    stopFindInPage: () => void;
    on: (event: string, handler: (details: { message: string }) => void) => void;
  };
}

function fakeView(url: string): FakeView {
  const view: FakeView = {
    visible: true,
    bounds: { x: 0, y: 0, width: 0, height: 0 },
    radius: 0,
    setVisible: (v) => (view.visible = v),
    setBounds: (b) => (view.bounds = b),
    setBorderRadius: (r) => (view.radius = r),
    webContents: {
      url,
      isolated: [],
      floatResult: true,
      focus: () => undefined,
      close: () => undefined,
      isDestroyed: () => false,
      isCurrentlyAudible: () => false,
      getURL: () => view.webContents.url,
      getZoomFactor: () => 1,
      executeJavaScript: () => Promise.resolve(),
      executeJavaScriptInIsolatedWorld: (_id, [{ code }]) => {
        view.webContents.isolated.push(code);
        return Promise.resolve(
          code === EXIT_FLOAT_SCRIPT ? undefined : view.webContents.floatResult,
        );
      },
      setBackgroundThrottling: () => undefined,
      setAudioMuted: () => undefined,
      stopFindInPage: () => undefined,
      on: (event, handler) => {
        if (event === "console-message") view.webContents.consoleHandler = handler;
      },
    },
  };
  return view;
}

vi.mock("../electron/serviceViews/create", () => ({
  createServiceView: (service: Service) => {
    const view = fakeView(service.url);
    created.set(service.id, view);
    return view;
  },
}));

const WINDOW = { width: 1200, height: 800 };
const pane: Bounds = {
  x: SIDEBAR_WIDTH,
  y: TITLEBAR_HEIGHT,
  width: WINDOW.width - SIDEBAR_WIDTH,
  height: WINDOW.height - TITLEBAR_HEIGHT,
};
const inside = (r: Bounds, p: Bounds) =>
  r.x >= p.x && r.y >= p.y && r.x + r.width <= p.x + p.width && r.y + r.height <= p.y + p.height;

let children: unknown[];
let sendToUi: ReturnType<typeof vi.fn>;
const yt = () => created.get("yt")!;
const flush = () => new Promise((r) => setTimeout(r, 0));
const report = (message: string) => yt().webContents.consoleHandler!({ message });
const token = () => {
  const code = yt().webContents.isolated.find((c) => c.includes("const TOKEN"))!;
  return /const TOKEN = "([^"]+)"/.exec(code)![1];
};

async function floatYouTube() {
  visibility.showService("yt");
  visibility.showService("gmail");
  await flush();
}

beforeEach(() => {
  created.clear();
  visibility.clearAllViewState();
  visibility.setServiceLayerVisible(true);
  viewState.windowFocused = true;
  viewState.viewsSuppressed = false;
  storeData.services = [
    { id: "yt", name: "YouTube", url: "https://www.youtube.com/watch?v=x" } as Service,
    { id: "gmail", name: "Gmail", url: "https://mail.google.com" } as Service,
  ];
  children = [];
  sendToUi = vi.fn();
  const contentView = {
    children,
    addChildView: (v: unknown) => {
      const i = children.indexOf(v);
      if (i >= 0) children.splice(i, 1);
      children.push(v);
    },
    removeChildView: (v: unknown) => {
      const i = children.indexOf(v);
      if (i >= 0) children.splice(i, 1);
    },
  };
  initServiceViews({
    getMainWindow: () =>
      ({ getContentSize: () => [WINDOW.width, WINDOW.height], contentView }) as never,
    getUiView: () => ({ webContents: { focus: vi.fn(), send: sendToUi } }) as never,
    openLinkPreview: () => undefined,
    closeLinkPreview: () => undefined,
    onKeyInput: () => undefined,
  });
});

describe("in-app floating player", () => {
  it("shrinks the YouTube view into a player inside the pane, above the active service", async () => {
    await floatYouTube();
    expect(isVideoFloating("yt")).toBe(true);
    expect(yt().visible).toBe(true);
    expect(yt().radius).toBeGreaterThan(0);
    expect(yt().bounds.width).toBeLessThan(pane.width);
    expect(inside(yt().bounds, pane)).toBe(true);
    expect(children[children.length - 1]).toBe(yt());
    expect(created.get("gmail")!.visible).toBe(true);
  });

  it("stays above a service opened later", async () => {
    storeData.services.push({ id: "slack", name: "Slack", url: "https://slack.com" } as Service);
    await floatYouTube();
    visibility.showService("slack");
    expect(children[children.length - 1]).toBe(yt());
  });

  it("stays above Home", async () => {
    visibility.showService("yt");
    visibility.hideActiveService();
    await flush();
    expect(yt().visible).toBe(true);
    expect(inside(yt().bounds, pane)).toBe(true);
  });

  it("opens nothing when nothing was playing", async () => {
    visibility.showService("yt");
    yt().webContents.floatResult = false;
    visibility.showService("gmail");
    await flush();
    expect(isVideoFloating("yt")).toBe(false);
    expect(yt().visible).toBe(false);
  });

  it("hides under an app dialog and comes back after it", async () => {
    await floatYouTube();
    visibility.setServiceLayerVisible(false);
    expect(yt().visible).toBe(false);
    visibility.setServiceLayerVisible(true);
    expect(yt().visible).toBe(true);
  });

  it("stays hidden when it opens while a dialog is up", async () => {
    visibility.showService("yt");
    visibility.setServiceLayerVisible(false);
    visibility.showService("gmail");
    await flush();
    expect(yt().visible).toBe(false);
  });

  it("follows a drag but never leaves the pane", async () => {
    await floatYouTube();
    const before = yt().bounds;
    report(`${token()}:move:-100,-50`);
    expect(yt().bounds.x).toBe(before.x - 100);
    expect(yt().bounds.y).toBe(before.y - 50);
    report(`${token()}:move:-9999,-9999`);
    expect(yt().bounds.x).toBe(pane.x);
    expect(yt().bounds.y).toBe(pane.y);
  });

  it("stays inside the pane when the find bar takes a strip", async () => {
    await floatYouTube();
    report(`${token()}:move:-9999,-9999`);
    setFindBarOpen(true);
    expect(yt().bounds.y).toBeGreaterThan(pane.y);
    setFindBarOpen(false);
  });

  it("Back to YouTube asks the app to show YouTube", async () => {
    await floatYouTube();
    report(token());
    expect(isVideoFloating("yt")).toBe(false);
    expect(yt().webContents.isolated).toContain(EXIT_FLOAT_SCRIPT);
    expect(sendToUi).toHaveBeenCalledWith("context-menu-action", {
      action: "show-service",
      serviceId: "yt",
    });
  });

  it("Close ends the float and stays on the current service", async () => {
    await floatYouTube();
    report(`${token()}:closed`);
    expect(isVideoFloating("yt")).toBe(false);
    expect(yt().visible).toBe(false);
    expect(yt().radius).toBe(0);
    expect(sendToUi).not.toHaveBeenCalled();
  });

  it("returning to YouTube puts the video back at full size", async () => {
    await floatYouTube();
    visibility.showService("yt");
    expect(isVideoFloating("yt")).toBe(false);
    expect(yt().visible).toBe(true);
    expect(yt().radius).toBe(0);
    expect(yt().bounds).toEqual(pane);
    expect(yt().webContents.isolated).toContain(EXIT_FLOAT_SCRIPT);
  });

  it("locking closes the player", async () => {
    await floatYouTube();
    visibility.setViewsSuppressed(true);
    expect(isVideoFloating("yt")).toBe(false);
    expect(yt().visible).toBe(false);
    visibility.setViewsSuppressed(false);
    expect(yt().visible).toBe(false);
  });
});
