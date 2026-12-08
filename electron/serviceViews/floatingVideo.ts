import { randomUUID } from "crypto";
import type { WebContents, WebContentsView } from "electron";
import { store } from "../store";
import { isYouTubeUrl } from "../shared/youtube";
import { floatingVideos, getDeps, serviceViews, viewState } from "./state";
import { applyAutomationThrottling } from "./automationThrottling";
import { getViewBounds } from "./layout";
import {
  DEFAULT_PLAYER_OFFSET,
  movePlayer,
  playerBounds,
  type PlayerOffset,
} from "./floatingPlayerLayout";
import {
  EXIT_FLOAT_SCRIPT,
  FLOATING_VIDEO_WORLD_ID,
  buildFloatVideoScript,
  parseFloatMessage,
} from "./floatingVideoScript";

// The in-app floating YouTube player: leave a YouTube service while its video
// plays and the YouTube view itself shrinks into a small player in the
// service pane's bottom-right corner, drawn above whatever is on screen and
// kept inside the app window (floatingPlayerLayout.ts). It can be dragged,
// hides while an app dialog is up, and goes back to full size when you return
// to YouTube or press its Back to YouTube button. The workspace lock closes
// it. The page half lives in floatingVideoScript.ts.
//
// It used to be Chromium's Picture-in-Picture window, which floats over every
// app on the desktop; the player belongs to the app window instead.

const PLAYER_RADIUS = 10;

// Views whose console we already listen to for the player's reports
const listening = new WeakSet<WebContents>();

// Where the player sits, kept for the session so it reopens where it was left
let playerOffset: PlayerOffset = DEFAULT_PLAYER_OFFSET;

// An app dialog is open (the UI layer is up): players stay hidden under it
let hiddenByUiLayer = false;

function isYouTubeService(serviceId: string): boolean {
  const service = store.get("services").find((s) => s.id === serviceId);
  return isYouTubeUrl(service?.url);
}

/**
 * Float the video of a YouTube service that is being switched away from. Call
 * it before the view is hidden; the view comes back as the player once the
 * page has been turned into one.
 */
export function floatVideoIfPlaying(serviceId: string, view: WebContentsView) {
  const contents = view.webContents;
  if (contents.isDestroyed() || viewState.viewsSuppressed) return;
  if (!isYouTubeService(serviceId) || !isYouTubeUrl(contents.getURL())) return;
  listenForPlayerReports(serviceId, contents);

  const token = `__largs_float_${randomUUID()}__`;
  floatingVideos.set(serviceId, { token, shown: false });
  applyAutomationThrottling(view, serviceId);
  contents
    .executeJavaScriptInIsolatedWorld(FLOATING_VIDEO_WORLD_ID, [
      { code: buildFloatVideoScript(token) },
    ])
    .then((floated: unknown) => {
      if (floatingVideos.get(serviceId)?.token !== token) {
        // Unfloated (back on YouTube, or locked) before the player opened
        if (floated === true) exitFloat(contents);
        return;
      }
      if (floated === true) showPlayer(serviceId);
      else clearFloat(serviceId);
    })
    .catch(() => {
      if (floatingVideos.get(serviceId)?.token === token) clearFloat(serviceId);
    });
}

/** Put a service's floating video back in its page (it's being shown again). */
export function unfloatVideo(serviceId: string) {
  if (floatingVideos.has(serviceId)) clearFloat(serviceId);
}

/** Close every floating player (the workspace locked). */
export function exitAllFloatingVideos() {
  for (const serviceId of [...floatingVideos.keys()]) unfloatVideo(serviceId);
}

/** Drop the bookkeeping for a view that is being destroyed. */
export function forgetFloatingVideo(serviceId: string) {
  floatingVideos.delete(serviceId);
}

/** Players on screen, each with its view. */
function shownPlayers(): WebContentsView[] {
  const views: WebContentsView[] = [];
  for (const [serviceId, float] of floatingVideos) {
    const view = serviceViews.get(serviceId);
    if (float.shown && view && !view.webContents.isDestroyed()) views.push(view);
  }
  return views;
}

/** Keep every player inside the service pane (window resize, find bar, automation panel). */
export function repositionFloatingPlayers() {
  const bounds = playerBounds(getViewBounds(), playerOffset);
  for (const view of shownPlayers()) view.setBounds(bounds);
}

/** Keep every player above the service views (a service was just shown). */
export function raiseFloatingPlayers() {
  for (const view of shownPlayers()) raise(view);
}

/** Hide players while an app dialog is open, show them again once none is. */
export function setFloatingPlayersVisible(visible: boolean) {
  hiddenByUiLayer = !visible;
  for (const view of shownPlayers()) view.setVisible(visible && !viewState.viewsSuppressed);
}

// Child views draw in the order they were added. Re-adding a view is a fresh
// insertion on top, which is more dependable on Windows than a reorder.
function raise(view: WebContentsView) {
  const contentView = getDeps()?.getMainWindow()?.contentView;
  if (!contentView) return;
  const children = contentView.children;
  if (children[children.length - 1] === view) return;
  contentView.removeChildView(view);
  contentView.addChildView(view);
}

function showPlayer(serviceId: string) {
  const float = floatingVideos.get(serviceId);
  const view = serviceViews.get(serviceId);
  if (!float || !view || view.webContents.isDestroyed()) return;
  float.shown = true;
  view.setBorderRadius(PLAYER_RADIUS);
  view.setBounds(playerBounds(getViewBounds(), playerOffset));
  raise(view);
  view.setVisible(!hiddenByUiLayer && !viewState.viewsSuppressed);
}

function clearFloat(serviceId: string) {
  const wasShown = floatingVideos.get(serviceId)?.shown === true;
  floatingVideos.delete(serviceId);
  const view = serviceViews.get(serviceId);
  if (!view || view.webContents.isDestroyed()) return;
  exitFloat(view.webContents);
  if (wasShown) {
    view.setBorderRadius(0);
    // Hidden at full size again, unless it's being shown as the active service
    if (viewState.activeServiceId !== serviceId) view.setVisible(false);
    view.setBounds(getViewBounds());
  }
  applyAutomationThrottling(view, serviceId);
}

function exitFloat(contents: WebContents) {
  if (contents.isDestroyed()) return;
  contents
    .executeJavaScriptInIsolatedWorld(FLOATING_VIDEO_WORLD_ID, [{ code: EXIT_FLOAT_SCRIPT }])
    .catch(() => {});
}

function movePlayerBy(serviceId: string, dx: number, dy: number) {
  const view = serviceViews.get(serviceId);
  if (!view || view.webContents.isDestroyed()) return;
  // The page reports CSS px; the view's zoom scales them to window px
  const zoom = view.webContents.getZoomFactor() || 1;
  const pane = getViewBounds();
  playerOffset = movePlayer(pane, playerOffset, dx * zoom, dy * zoom);
  view.setBounds(playerBounds(pane, playerOffset));
}

// The player's reports. Back to YouTube: switch the app to this service, the
// way a sidebar click would. Close: the page paused the video, so end the
// float (the service goes back to being throttled and can hibernate) and stay
// where the user is. Move: follow the drag.
function listenForPlayerReports(serviceId: string, contents: WebContents) {
  if (listening.has(contents)) return;
  listening.add(contents);
  contents.on("console-message", (details) => {
    const float = floatingVideos.get(serviceId);
    const report = parseFloatMessage(details.message, float?.token);
    if (!report) return;
    if (report.kind === "move") {
      if (float?.shown) movePlayerBy(serviceId, report.dx, report.dy);
      return;
    }
    clearFloat(serviceId);
    if (report.kind === "closed") return;
    if (viewState.viewsSuppressed || viewState.activeServiceId === serviceId) return;
    // The renderer marks the service active and asks main to show it
    getDeps()
      ?.getUiView()
      ?.webContents.send("context-menu-action", { action: "show-service", serviceId });
  });
}
