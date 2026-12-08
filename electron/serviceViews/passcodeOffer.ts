import { randomUUID } from "crypto";
import { Menu, webFrameMain, type WebContentsView, type WebFrameMain } from "electron";
import { store } from "../store";
import { passcodeVault, typeInto } from "../passcodes";
import { fillSavedPasscode } from "./passcodeFill";
import { servicesOnSameSite } from "./passcodeSites";
import { getDeps, viewState } from "./state";
import {
  PASSCODE_OFFER_WORLD_ID,
  buildPasscodeOfferFrameScript,
  buildPasscodeOfferScript,
  offerMenuPosition,
  parseLoginFieldFocus,
  passcodesToOffer,
} from "./passcodeOfferScript";

// Offers a saved passcode as soon as you click into a login field, without a
// right-click: a native menu opens under the field (HTML can't draw above the
// view) listing the passcodes saved for this service, or for another service
// on the same site (a renamed or duplicated one, passcodeSites.ts). The page
// script and the rules live in passcodeOfferScript.ts. Nothing is decrypted until an item is
// clicked, and nothing is offered while the workspace is locked, the window is
// in the background or this service isn't the one on screen. A field inside an
// iframe is passed up to the top frame's script (issue #200).
const FRAME_SCRIPT = buildPasscodeOfferFrameScript();

export function attachPasscodeOffer(view: WebContentsView, serviceId: string) {
  const contents = view.webContents;
  // A fresh token per page load, so a page can't reuse one it once saw
  let token = "";

  contents.on("dom-ready", () => {
    if (contents.isDestroyed()) return;
    // Injected even with nothing saved yet, so a passcode saved while the page
    // is open is offered without a reload. It only listens for focus.
    token = `__largs_passcode_${randomUUID()}__`;
    contents
      .executeJavaScriptInIsolatedWorld(PASSCODE_OFFER_WORLD_ID, [
        { code: buildPasscodeOfferScript(token) },
      ])
      .catch(() => {});
    // Frames that were ready before the top page (the script guards repeats)
    for (const frame of contents.mainFrame.framesInSubtree) injectIntoFrame(frame);
  });

  // Every subframe, same-origin or not, at any depth, once its page is ready.
  // Electron has no isolated world per frame, so this script runs in the
  // frame page's world and holds no token (see passcodeOfferScript.ts).
  contents.on("frame-created", (_event, { frame }) => {
    frame?.on("dom-ready", () => injectIntoFrame(frame));
  });
  // A backstop for a frame whose dom-ready was missed (e.g. it swapped process)
  contents.on("did-frame-finish-load", (_event, isMainFrame, processId, routingId) => {
    if (isMainFrame) return;
    const frame = webFrameMain.fromId(processId, routingId);
    if (frame) injectIntoFrame(frame);
  });

  contents.on("console-message", (details) => {
    const focus = parseLoginFieldFocus(details.message, token);
    if (!focus || !canOffer(view, serviceId)) return;

    const related = servicesOnSameSite(store.get("services"), serviceId, contents.getURL());
    const passcodes = passcodesToOffer(passcodeVault.list(), serviceId, focus.kind, related);
    const mainWindow = getDeps()?.getMainWindow();
    if (passcodes.length === 0 || !mainWindow) return;

    const fillUsername = (text: string) => {
      if (text && !contents.isDestroyed()) void typeInto(contents, text);
    };
    const template: Electron.MenuItemConstructorOptions[] = passcodes.map((p) => {
      const name = p.username ? `${p.label} (${p.username})` : p.label;
      return focus.kind === "password"
        ? { label: `Fill passcode: ${name}`, click: () => fillSavedPasscode(contents, p.id) }
        : { label: `Fill username: ${name}`, click: () => fillUsername(p.username) };
    });

    const { x, y } = offerMenuPosition(focus, view.getBounds(), contents.getZoomFactor());
    Menu.buildFromTemplate(template).popup({ window: mainWindow, x, y });
  });
}

function injectIntoFrame(frame: WebFrameMain) {
  try {
    if (frame.isDestroyed() || !frame.parent) return;
    frame.executeJavaScript(FRAME_SCRIPT).catch(() => {});
  } catch {
    // The frame went away between the event and the call
  }
}

function canOffer(view: WebContentsView, serviceId: string): boolean {
  return (
    !view.webContents.isDestroyed() &&
    !viewState.viewsSuppressed &&
    viewState.windowFocused &&
    viewState.activeServiceId === serviceId &&
    view.getVisible()
  );
}
