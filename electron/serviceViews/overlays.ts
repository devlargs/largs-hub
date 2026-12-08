import { WebContentsView } from "electron";
import { store } from "../store";
import { serviceViews, viewState } from "./state";
import { shouldBlurOnLoad } from "./blurPolicy";
import {
  APPLY_BLUR_SCRIPT,
  REMOVE_BLUR_SCRIPT,
  REMOVE_PRIVACY_SCRIPT,
  buildPrivacyScript,
} from "./scripts";

// Blur-when-inactive and privacy-mode overlays, injected into the page itself
// since nothing native can be drawn above a service view. Purely visual — the
// page underneath keeps working (the overlays never take pointer events).

function inject(view: WebContentsView, script: string) {
  if (view.webContents.isDestroyed()) return;
  view.webContents.executeJavaScript(script).catch(() => {});
}

export function applyBlurToView(view: WebContentsView) {
  inject(view, APPLY_BLUR_SCRIPT);
}

export function removeBlurFromView(view: WebContentsView) {
  inject(view, REMOVE_BLUR_SCRIPT);
}

// Each cover has its own size and opacity, and both share a pattern, in the global privacy settings. Re-
// applied on every load since a navigation wipes the injected elements.
export function applyPrivacyToView(view: WebContentsView) {
  if (view.webContents.isDestroyed()) return;
  inject(
    view,
    buildPrivacyScript({
      verticalPercent: store.get("privacyCoverPercent"),
      verticalOpacity: store.get("privacyOpacity"),
      horizontalPercent: store.get("privacyHorizontalPercent"),
      horizontalOpacity: store.get("privacyHorizontalOpacity"),
      pattern: store.get("privacyPattern"),
    }),
  );
}

export function removePrivacyFromView(view: WebContentsView) {
  inject(view, REMOVE_PRIVACY_SCRIPT);
}

export function isPrivacyMode(serviceId: string): boolean {
  return store.get("services").find((s) => s.id === serviceId)?.privacyMode === true;
}

export function isBlurWhenInactive(serviceId: string): boolean {
  return store.get("services").find((s) => s.id === serviceId)?.blurWhenInactive === true;
}

// Re-inject the overlay everywhere it's active, so a settings change takes
// effect immediately instead of on the next navigation.
export function refreshPrivacyOverlays() {
  for (const [serviceId, view] of serviceViews) {
    if (isPrivacyMode(serviceId)) applyPrivacyToView(view);
  }
}

// A new document has none of the injected overlays, so after every load put
// back the ones that apply: the privacy cover, and the blur on the active view
// of an unfocused window. Read from the store, since the `service` captured at
// view creation goes stale after an edit.
export function reapplyOverlaysOnLoad(view: WebContentsView, serviceId: string) {
  if (isPrivacyMode(serviceId)) applyPrivacyToView(view);
  const blur = shouldBlurOnLoad({
    serviceId,
    activeServiceId: viewState.activeServiceId,
    windowFocused: viewState.windowFocused,
    blurWhenInactive: isBlurWhenInactive(serviceId),
  });
  if (blur) applyBlurToView(view);
}
