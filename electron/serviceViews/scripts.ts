// Page scripts injected into service views and call windows with
// executeJavaScript. Pure strings/builders with no Electron imports, so they
// can be snapshot-tested (test/serviceViewScripts.test.ts): a stray edit to an
// id or selector here silently breaks the overlay or call it drives.

// --- Blur when inactive ------------------------------------------------------

export const BLUR_OVERLAY_ID = "__largs_blur_overlay__";

export const APPLY_BLUR_SCRIPT = `
    (function() {
      if (document.getElementById('${BLUR_OVERLAY_ID}')) return;
      const el = document.createElement('div');
      el.id = '${BLUR_OVERLAY_ID}';
      el.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);z-index:2147483647;pointer-events:none;transition:opacity 0.15s ease;';
      document.documentElement.appendChild(el);
    })()
  `;

export const REMOVE_BLUR_SCRIPT = `
    (function() {
      const el = document.getElementById('${BLUR_OVERLAY_ID}');
      if (el) el.remove();
    })()
  `;

// --- Privacy mode ------------------------------------------------------------

// The privacy cover scripts live in their own module (with the watcher that
// lifts the cover over full-screen media); re-exported so importers don't change.
export * from "./privacyScripts";

// --- Messenger call window ---------------------------------------------------

// Meta's /groupcall/ page opens on a "Ready to call?" screen with a "Start
// call" button — the call isn't placed until it's clicked. To make the call
// actually connect automatically (the whole point of the feature), poll for
// that button once the page loads and click it. Resolves true once clicked so
// the caller stops re-injecting; the button is gone once in-call, so a stray
// extra run is a no-op.
export const AUTO_START_CALL_SCRIPT = `
  (() => new Promise((resolve) => {
    const deadline = Date.now() + 15000;
    const scan = () => {
      for (const el of document.querySelectorAll('div[role="button"], button')) {
        const label = (el.getAttribute('aria-label') || '').trim();
        const text = (el.textContent || '').trim();
        if (/^start call$/i.test(label) || /^start call$/i.test(text)) {
          el.click();
          resolve(true);
          return;
        }
      }
      if (Date.now() < deadline) setTimeout(scan, 300);
      else resolve(false);
    };
    scan();
  }))()
`;

// Click Messenger's red end-call button so the call ends cleanly on Messenger's
// side (the callee stops ringing) before we tear the popup down.
export const HANGUP_SCRIPT = `
  (() => {
    const rx = /end call|leave call|hang ?up|end room/i;
    for (const el of document.querySelectorAll('div[role="button"], button, [aria-label]')) {
      const label = (el.getAttribute('aria-label') || '').trim();
      if (label && rx.test(label)) { el.click(); return true; }
    }
    return false;
  })()
`;

const RING_COUNTDOWN_ID = "__largs_ring_countdown__";

// One round-trip into the call popup per poll: (1) draw/update a countdown pill
// showing how many seconds until an unanswered call is hung up and the cycle
// restarts, and (2) return the call-duration timer if the page shows one. A
// connected Messenger call shows a timer counting up; the outgoing "ringing"
// screen doesn't — seeing that timer advance is what tells "answered" from
// "still ringing". (The pill's own text isn't a m:ss timer, so it can't
// false-positive the scan.)
export function buildCallOverlayScript(remainingSec: number): string {
  return `
    (() => {
      let el = document.getElementById('${RING_COUNTDOWN_ID}');
      if (!el) {
        el = document.createElement('div');
        el.id = '${RING_COUNTDOWN_ID}';
        el.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;background:rgba(24,24,37,0.92);color:#fff;font:600 13px system-ui,-apple-system,sans-serif;padding:6px 14px;border-radius:999px;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,0.45);';
        (document.body || document.documentElement).appendChild(el);
      }
      el.textContent = 'Ending call in ${remainingSec}s';
      for (const node of document.querySelectorAll('span, div')) {
        if (node.children.length) continue;
        const t = (node.textContent || '').trim();
        if (/^\\d{1,2}:\\d{2}(:\\d{2})?$/.test(t)) return t;
      }
      return null;
    })()
  `;
}

export const REMOVE_CALL_OVERLAY_SCRIPT = `
  (() => {
    const el = document.getElementById('${RING_COUNTDOWN_ID}');
    if (el) el.remove();
  })()
`;

// Google Messages for web: whether a phone is paired (the conversation list
// is up, rather than the QR pairing page), and the text of anything that looks
// like a banner. Read-only; parsePhoneStatus (shared/phoneStatus.ts) decides
// what the text means. The selectors are guesses at the page's markup, kept
// broad on purpose: a miss just means no status is shown.
export const GOOGLE_MESSAGES_STATUS_SCRIPT = `
  (() => {
    const paired = !!document.querySelector('mws-conversations-list, mws-conversation-list-item, [data-e2e-conversation]');
    const selectors = '[role="alert"], [role="status"], [class*="banner" i], mws-banner, [class*="snackbar" i]';
    const banners = [];
    for (const el of document.querySelectorAll(selectors)) {
      const text = (el.innerText || el.textContent || '').trim().replace(/\\s+/g, ' ');
      if (text && text.length <= 300 && !banners.includes(text)) banners.push(text);
      if (banners.length >= 20) break;
    }
    return { paired, banners };
  })()
`;

// Reddit: the video player under a right-click at CSS point (x, y). Reddit's
// player sits inside shadow roots, so this descends through them from the
// point, then climbs back out looking for <shreddit-player*> and a <video>,
// falling back to any player whose box contains the point. Returns null when
// there's no video there, else the player's redd.it attributes and the
// video's source for pickRedditVideoUrl (redditVideoUrl.ts) to choose from.
export function buildRedditVideoProbeScript(x: number, y: number): string {
  const px = Number.isFinite(x) ? Math.round(x) : 0;
  const py = Number.isFinite(y) ? Math.round(y) : 0;
  return `
  (() => {
    const x = ${px}, y = ${py};
    const isPlayer = (el) => /^SHREDDIT-PLAYER/.test(el.tagName || '');
    let el = document.elementFromPoint(x, y);
    const seen = new Set();
    while (el && el.shadowRoot && !seen.has(el)) {
      seen.add(el);
      const inner = el.shadowRoot.elementFromPoint(x, y);
      if (!inner || inner === el) break;
      el = inner;
    }
    let player = null, video = null;
    for (let node = el; node && !player; node = node.parentElement || (node.getRootNode().host || null)) {
      if (!video && node.tagName === 'VIDEO') video = node;
      if (isPlayer(node)) player = node;
    }
    if (!player) {
      for (const p of document.querySelectorAll('shreddit-player, shreddit-player-2')) {
        const r = p.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { player = p; break; }
      }
    }
    if (!player && !video) return null;
    if (!video && player) {
      video = player.querySelector('video') || (player.shadowRoot && player.shadowRoot.querySelector('video'));
    }
    const attributes = {};
    if (player) {
      for (const a of player.attributes) {
        if (a.value.includes('redd.it') && a.value.length <= 200000) attributes[a.name] = a.value;
      }
    }
    return { attributes, videoSrc: video ? (video.currentSrc || video.src || '') : '' };
  })()
`;
}

// Reddit: its "Get the best of Reddit in the app" sheet (<configured-xpromo-modal>
// around a blocking <rpl-bottom-sheet>) comes up after half a minute with no
// way to close it, and locks the page's scroll. Remove it whenever it appears,
// and drop the scroll lock it left behind. Installed once per page load; the
// observer catches the sheet however late Reddit adds it.
export const REDDIT_APP_PROMPT_SELECTOR =
  'configured-xpromo-modal, [dialog-id^="configured-xpromo"], [dialog-classname*="xpromo"]';

export const REMOVE_REDDIT_APP_PROMPT_SCRIPT = `
  (() => {
    if (window.__largsNoRedditAppPrompt) return;
    window.__largsNoRedditAppPrompt = true;
    const selector = '${REDDIT_APP_PROMPT_SELECTOR}';
    const sweep = () => {
      const found = document.querySelectorAll(selector);
      if (!found.length) return;
      for (const el of found) el.remove();
      if (document.body) document.body.classList.remove('rpl-scroll-lock');
    };
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      setTimeout(() => { queued = false; sweep(); }, 50);
    }).observe(document.documentElement, { childList: true, subtree: true });
    sweep();
  })()
`;
