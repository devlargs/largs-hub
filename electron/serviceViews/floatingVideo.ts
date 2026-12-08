import { randomUUID } from "crypto";
import type { WebContents, WebContentsView } from "electron";
import { store } from "../store";
import { isYouTubeUrl } from "../shared/youtube";
import { floatingVideos, getDeps, serviceViews, viewState } from "./state";
import { applyAutomationThrottling } from "./automationThrottling";
import {
  EXIT_FLOAT_SCRIPT,
  FLOATING_VIDEO_WORLD_ID,
  buildFloatVideoScript,
  isBackToTabMessage,
  isPlayerClosedMessage,
} from "./floatingVideoScript";

// The floating YouTube player: leave a YouTube service while its video plays
// and the video moves into Chromium's Picture-in-Picture window, which stays
// on top and keeps playing while you work in other services. Coming back to
// YouTube (or the player's "back to tab" button) puts it back in the page; the
// workspace lock closes it. The page scripts live in floatingVideoScript.ts.

// Views whose console we already listen to for the player's close reports
const listening = new WeakSet<WebContents>();

function isYouTubeService(serviceId: string): boolean {
  const service = store.get("services").find((s) => s.id === serviceId);
  return isYouTubeUrl(service?.url);
}

/**
 * Float the video of a YouTube service that is being switched away from. Call
 * it before the view is hidden, so the request runs while the page is visible.
 */
export function floatVideoIfPlaying(serviceId: string, view: WebContentsView) {
  const contents = view.webContents;
  if (contents.isDestroyed() || viewState.viewsSuppressed) return;
  if (!isYouTubeService(serviceId) || !isYouTubeUrl(contents.getURL())) return;
  listenForPlayerClose(serviceId, contents);

  const token = `__largs_float_${randomUUID()}__`;
  floatingVideos.set(serviceId, token);
  applyAutomationThrottling(view, serviceId);
  contents
    .executeJavaScriptInIsolatedWorld(
      FLOATING_VIDEO_WORLD_ID,
      [{ code: buildFloatVideoScript(token) }],
      true, // a user gesture: Picture-in-Picture refuses to open without one
    )
    .then((floated: unknown) => {
      if (floatingVideos.get(serviceId) !== token) {
        // Unfloated (back on YouTube, or locked) before the player opened
        if (floated === true) exitFloat(contents);
        return;
      }
      if (floated !== true) clearFloat(serviceId);
    })
    .catch(() => {
      if (floatingVideos.get(serviceId) === token) clearFloat(serviceId);
    });
}

/** Put a service's floating video back in its page (it's being shown again). */
export function unfloatVideo(serviceId: string) {
  if (!floatingVideos.has(serviceId)) return;
  // Forget it first, so the player closing doesn't read as "back to tab"
  clearFloat(serviceId);
  const view = serviceViews.get(serviceId);
  if (view) exitFloat(view.webContents);
}

/** Close every floating player (the workspace locked). */
export function exitAllFloatingVideos() {
  for (const serviceId of [...floatingVideos.keys()]) unfloatVideo(serviceId);
}

/** Drop the bookkeeping for a view that is being destroyed. */
export function forgetFloatingVideo(serviceId: string) {
  floatingVideos.delete(serviceId);
}

function clearFloat(serviceId: string) {
  floatingVideos.delete(serviceId);
  const view = serviceViews.get(serviceId);
  if (view) applyAutomationThrottling(view, serviceId);
}

function exitFloat(contents: WebContents) {
  if (contents.isDestroyed()) return;
  contents
    .executeJavaScriptInIsolatedWorld(FLOATING_VIDEO_WORLD_ID, [{ code: EXIT_FLOAT_SCRIPT }])
    .catch(() => {});
}

// The player closing. "Back to tab": switch the app to this YouTube service,
// the way a sidebar click would, and bring the window forward. The close
// button: just end the float.
function listenForPlayerClose(serviceId: string, contents: WebContents) {
  if (listening.has(contents)) return;
  listening.add(contents);
  contents.on("console-message", (details) => {
    const token = floatingVideos.get(serviceId);
    // Closed with X: the video is paused, so end the float (the service goes
    // back to being throttled and can hibernate) and stay where the user is
    if (isPlayerClosedMessage(details.message, token)) {
      clearFloat(serviceId);
      return;
    }
    if (!isBackToTabMessage(details.message, token)) return;
    clearFloat(serviceId);
    if (viewState.viewsSuppressed || viewState.activeServiceId === serviceId) return;
    const deps = getDeps();
    const mainWindow = deps?.getMainWindow();
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
    // The renderer marks the service active and asks main to show it
    deps
      ?.getUiView()
      ?.webContents.send("context-menu-action", { action: "show-service", serviceId });
  });
}
