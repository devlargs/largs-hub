// Privacy cover page scripts, injected into service views with
// executeJavaScript. Pure strings/builders with no Electron imports, so they
// can be snapshot-tested (test/serviceViewScripts.test.ts).

import { privacyPatternCss } from "../shared/privacyPatterns";

// Two panels injected over the page, so a glance at the screen only reveals the
// uncovered remainder. The vertical cover comes down from the top over a share
// of the page height; the horizontal one comes in from the left over a share of
// the page width. Each has its own size and opacity, and a size of 0 turns that
// cover off. The panels carry a faint pattern of the user's choice (diagonal
// stripes by default, or none) so a cover reads as a deliberate privacy screen
// rather than a blank or broken page (electron/shared/privacyPatterns.ts).
export const PRIVACY_VERTICAL_ID = "__largs_privacy_overlay__";
export const PRIVACY_HORIZONTAL_ID = "__largs_privacy_overlay_h__";

/** The page-side hook the watcher installs; calling it re-checks the bypass. */
export const PRIVACY_WATCH_HOOK = "__largsPrivacyWatch";

export interface PrivacySettings {
  verticalPercent: unknown;
  verticalOpacity: unknown;
  horizontalPercent: unknown;
  horizontalOpacity: unknown;
  pattern: unknown;
}

export function clampPercent(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(0, Math.round(value)));
}

// The cover steps aside while the page shows media full screen, since the
// user opened it to look at it: anything in the browser's full-screen mode (a
// video's full-screen button, on any service), and WhatsApp's media viewer
// (clicking a photo or video in a chat), which is an in-page overlay rather
// than real full screen. The viewer is recognised by its markers, or failing
// that by a photo or video that fills much of the window and sits centred in
// it — chat thumbnails are smaller and hug one side of the conversation. The
// cover comes back as soon as the viewer closes. "Much of the window" alone
// isn't enough in a small window, where a chat photo (WhatsApp caps those at
// about 330px) is already half the width: the media also has to be centred
// top to bottom, which rules out ones scrolled out of view, and bigger than a
// chat photo can be (MIN_VIEWER_MEDIA_PX). In a very small window the cover
// may then stay over the viewer; it never lifts over the chat. Installed once per page; each
// later injection just re-runs the check (re-applying the panels' style
// clears the display it set).
const MIN_VIEWER_MEDIA_PX = 420;

export const PRIVACY_WATCH_SCRIPT = `
      if (typeof window.${PRIVACY_WATCH_HOOK} === 'function') { window.${PRIVACY_WATCH_HOOK}(); return; }
      const ids = ['${PRIVACY_VERTICAL_ID}', '${PRIVACY_HORIZONTAL_ID}'];
      const onWhatsApp = /(^|\\.)whatsapp\\.com$/i.test(location.hostname);
      const markers = '[data-animate-media-viewer], [data-icon="x-viewer"]';
      const visible = (el) => !el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const mediaViewerOpen = () => {
        if (document.querySelector(markers)) return true;
        const vw = window.innerWidth, vh = window.innerHeight;
        for (const el of document.querySelectorAll('img, video')) {
          const r = el.getBoundingClientRect();
          if (r.width < vw * 0.5 && r.height < vh * 0.6) continue;
          if (r.width < ${MIN_VIEWER_MEDIA_PX} && r.height < ${MIN_VIEWER_MEDIA_PX}) continue;
          if (Math.abs(r.left + r.width / 2 - vw / 2) > vw * 0.1) continue;
          if (Math.abs(r.top + r.height / 2 - vh / 2) > vh * 0.2) continue;
          if (visible(el)) return true;
        }
        return false;
      };
      const update = () => {
        const panels = ids.map((id) => document.getElementById(id)).filter(Boolean);
        if (!panels.length) return;
        const bypass = !!document.fullscreenElement || (onWhatsApp && mediaViewerOpen());
        for (const el of panels) el.style.display = bypass ? 'none' : '';
      };
      let timer = 0;
      const schedule = () => {
        if (timer) return;
        timer = setTimeout(() => { timer = 0; update(); setTimeout(update, 350); }, 80);
      };
      window.${PRIVACY_WATCH_HOOK} = update;
      document.addEventListener('fullscreenchange', update);
      window.addEventListener('resize', schedule);
      if (onWhatsApp) {
        new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
      }
      update();
`;

/** Add, resize or remove both privacy panels to match the stored settings. */
export function buildPrivacyScript(settings: PrivacySettings): string {
  const verticalPercent = clampPercent(settings.verticalPercent, 50);
  const verticalOpacity = clampPercent(settings.verticalOpacity, 100) / 100;
  const horizontalPercent = clampPercent(settings.horizontalPercent, 0);
  const horizontalOpacity = clampPercent(settings.horizontalOpacity, 100) / 100;
  const base =
    "position:fixed;top:0;left:0;background-color:#181825;" +
    privacyPatternCss(settings.pattern) +
    "z-index:2147483647;pointer-events:none;";
  const verticalCss =
    verticalPercent > 0
      ? `${base}width:100vw;height:${verticalPercent}vh;opacity:${verticalOpacity};`
      : "";
  const horizontalCss =
    horizontalPercent > 0
      ? `${base}width:${horizontalPercent}vw;height:100vh;opacity:${horizontalOpacity};`
      : "";
  return `
    (function() {
      const panels = [
        ['${PRIVACY_VERTICAL_ID}', '${verticalCss}'],
        ['${PRIVACY_HORIZONTAL_ID}', '${horizontalCss}'],
      ];
      for (const [id, css] of panels) {
        const existing = document.getElementById(id);
        if (!css) { if (existing) existing.remove(); continue; }
        if (existing) { existing.style.cssText = css; continue; }
        const el = document.createElement('div');
        el.id = id;
        el.style.cssText = css;
        document.documentElement.appendChild(el);
      }
    })();
    (function() {${PRIVACY_WATCH_SCRIPT}    })()
  `;
}

export const REMOVE_PRIVACY_SCRIPT = `
    (function() {
      for (const id of ['${PRIVACY_VERTICAL_ID}', '${PRIVACY_HORIZONTAL_ID}']) {
        const el = document.getElementById(id);
        if (el) el.remove();
      }
    })()
  `;
