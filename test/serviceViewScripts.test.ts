import { describe, expect, it } from "vitest";
import {
  APPLY_BLUR_SCRIPT,
  AUTO_START_CALL_SCRIPT,
  HANGUP_SCRIPT,
  PRIVACY_HORIZONTAL_ID,
  PRIVACY_VERTICAL_ID,
  GOOGLE_MESSAGES_STATUS_SCRIPT,
  REMOVE_BLUR_SCRIPT,
  REMOVE_CALL_OVERLAY_SCRIPT,
  REMOVE_PRIVACY_SCRIPT,
  REMOVE_REDDIT_APP_PROMPT_SCRIPT,
  REDDIT_APP_PROMPT_SELECTOR,
  buildCallOverlayScript,
  buildPrivacyScript,
  buildRedditVideoProbeScript,
  clampPercent,
} from "../electron/serviceViews/scripts";

// Injected page scripts fail silently (executeJavaScript(...).catch(() => {})),
// so a syntax slip or a renamed id only shows up as an overlay or call that
// quietly stops working. Parse each one and pin its text.

// Throws on a syntax error without running anything.
const parses = (code: string) => new Function(code);

const DEFAULT_PRIVACY = {
  verticalPercent: 50,
  verticalOpacity: 100,
  horizontalPercent: 0,
  horizontalOpacity: 100,
  pattern: "diagonal",
};

const STATIC_SCRIPTS = {
  APPLY_BLUR_SCRIPT,
  REMOVE_BLUR_SCRIPT,
  REMOVE_PRIVACY_SCRIPT,
  AUTO_START_CALL_SCRIPT,
  HANGUP_SCRIPT,
  REMOVE_CALL_OVERLAY_SCRIPT,
  GOOGLE_MESSAGES_STATUS_SCRIPT,
  REMOVE_REDDIT_APP_PROMPT_SCRIPT,
};

describe("service view scripts", () => {
  it.each(Object.entries(STATIC_SCRIPTS))("%s parses and matches its snapshot", (_name, code) => {
    expect(() => parses(code)).not.toThrow();
    expect(code).toMatchSnapshot();
  });

  it("builds a parseable call overlay script with the countdown baked in", () => {
    const code = buildCallOverlayScript(17);
    expect(() => parses(code)).not.toThrow();
    expect(code).toContain("Ending call in 17s");
    expect(code).toMatchSnapshot();
  });

  it("keeps the m:ss timer regex escaped once it's inside the page", () => {
    // The source needs \\d so the page sees \d; a single backslash would be
    // eaten by the template literal and the answer detection would never fire.
    expect(buildCallOverlayScript(1)).toContain("/^\\d{1,2}:\\d{2}(:\\d{2})?$/");
  });
});

describe("GOOGLE_MESSAGES_STATUS_SCRIPT", () => {
  // Runs the script against a stand-in document.
  const run = (pairedEl: boolean, texts: string[]) => {
    const document = {
      querySelector: () => (pairedEl ? {} : null),
      querySelectorAll: () => texts.map((innerText) => ({ innerText })),
    };
    return new Function("document", `return (${GOOGLE_MESSAGES_STATUS_SCRIPT})`)(document);
  };

  it("reports pairing and the banner texts, whitespace collapsed and deduplicated", () => {
    const texts = ["  Phone battery\n low ", "Phone battery low", "", "Turn on notifications"];
    expect(run(true, texts)).toEqual({
      paired: true,
      banners: ["Phone battery low", "Turn on notifications"],
    });
  });

  it("reports an unpaired page", () => {
    expect(run(false, [])).toEqual({ paired: false, banners: [] });
  });
});

describe("buildPrivacyScript", () => {
  it("draws the default top-half cover and no side cover", () => {
    const code = buildPrivacyScript(DEFAULT_PRIVACY);
    expect(() => parses(code)).not.toThrow();
    expect(code).toContain(`['${PRIVACY_VERTICAL_ID}', 'position:fixed`);
    expect(code).toContain("height:50vh;opacity:1;");
    expect(code).toContain("background-image:repeating-linear-gradient(45deg,");
    expect(code).toContain(`['${PRIVACY_HORIZONTAL_ID}', '']`);
    expect(code).toMatchSnapshot();
  });

  it("draws both covers with their own size and opacity", () => {
    const code = buildPrivacyScript({
      verticalPercent: 30,
      verticalOpacity: 80,
      horizontalPercent: 25,
      horizontalOpacity: 40,
      pattern: "diagonal",
    });
    expect(code).toContain("width:100vw;height:30vh;opacity:0.8;");
    expect(code).toContain("width:25vw;height:100vh;opacity:0.4;");
  });

  it("turns a cover off at size 0", () => {
    const code = buildPrivacyScript({ ...DEFAULT_PRIVACY, verticalPercent: 0 });
    expect(code).toContain(`['${PRIVACY_VERTICAL_ID}', '']`);
  });

  it("falls back to defaults for unset or corrupt settings", () => {
    const code = buildPrivacyScript({
      verticalPercent: undefined,
      verticalOpacity: "x",
      horizontalPercent: NaN,
      horizontalOpacity: null,
      pattern: "plaid",
    });
    expect(code).toBe(buildPrivacyScript(DEFAULT_PRIVACY));
  });

  it("draws the chosen pattern, or none", () => {
    const grid = buildPrivacyScript({ ...DEFAULT_PRIVACY, pattern: "grid" });
    expect(() => parses(grid)).not.toThrow();
    expect(grid).toContain("background-size:16px 16px;");
    const plain = buildPrivacyScript({ ...DEFAULT_PRIVACY, pattern: "none" });
    expect(() => parses(plain)).not.toThrow();
    expect(plain).not.toContain("background-image");
    expect(plain).toContain("background-color:#181825;");
  });
});

describe("clampPercent", () => {
  it("rounds and clamps to 0–100", () => {
    expect(clampPercent(42.6, 0)).toBe(43);
    expect(clampPercent(-5, 50)).toBe(0);
    expect(clampPercent(250, 50)).toBe(100);
  });

  it("uses the fallback for non-numbers", () => {
    expect(clampPercent(undefined, 50)).toBe(50);
    expect(clampPercent(Infinity, 7)).toBe(7);
    expect(clampPercent("30", 7)).toBe(7);
  });

  it("builds a parseable Reddit video probe with the point baked in", () => {
    const code = buildRedditVideoProbeScript(120.6, 48.2);
    expect(() => parses(code)).not.toThrow();
    expect(code).toContain("const x = 121, y = 48;");
    expect(code).toMatchSnapshot();
  });

  it("never bakes a non-number into the Reddit probe", () => {
    expect(buildRedditVideoProbeScript(Number.NaN, Infinity)).toContain("const x = 0, y = 0;");
  });
});

describe("REMOVE_REDDIT_APP_PROMPT_SCRIPT", () => {
  // Runs the script against a stand-in page: `sheets` is what the selector
  // currently matches, and `mutate()` fires the observer and its timer.
  const page = (sheetCount: number) => {
    let sheets = Array.from({ length: sheetCount }, () => ({ removed: false }));
    const bodyClasses = new Set(["rpl-scroll-lock"]);
    const window: Record<string, unknown> = {};
    let observerCallback: (() => void) | null = null;
    const timers: (() => void)[] = [];
    const document = {
      documentElement: {},
      body: { classList: { remove: (c: string) => bodyClasses.delete(c) } },
      querySelectorAll: () => sheets.map((sheet) => ({ remove: () => (sheet.removed = true) })),
    };
    class MutationObserver {
      constructor(cb: () => void) {
        observerCallback = cb;
      }
      observe() {}
    }
    const setTimeout = (fn: () => void) => timers.push(fn);
    const run = () =>
      new Function(
        "window",
        "document",
        "MutationObserver",
        "setTimeout",
        REMOVE_REDDIT_APP_PROMPT_SCRIPT,
      )(window, document, MutationObserver, setTimeout);
    return {
      run,
      bodyClasses,
      get sheets() {
        return sheets;
      },
      add: (n: number) => (sheets = Array.from({ length: n }, () => ({ removed: false }))),
      mutate: () => {
        observerCallback?.();
        observerCallback?.();
        timers.splice(0).forEach((fn) => fn());
      },
      timers,
    };
  };

  it("removes a sheet already on the page and unlocks scrolling", () => {
    const p = page(1);
    p.run();
    expect(p.sheets.every((s) => s.removed)).toBe(true);
    expect(p.bodyClasses.has("rpl-scroll-lock")).toBe(false);
  });

  it("leaves the scroll lock alone when there's no sheet", () => {
    const p = page(0);
    p.run();
    expect(p.bodyClasses.has("rpl-scroll-lock")).toBe(true);
  });

  it("removes a sheet Reddit adds later, batching mutations into one sweep", () => {
    const p = page(0);
    p.run();
    p.add(2);
    p.mutate();
    expect(p.sheets.every((s) => s.removed)).toBe(true);
    expect(p.bodyClasses.has("rpl-scroll-lock")).toBe(false);
  });

  it("installs only once per page", () => {
    const p = page(0);
    p.run();
    p.run();
    p.add(1);
    p.mutate();
    expect(p.timers).toHaveLength(0);
    expect(p.sheets[0].removed).toBe(true);
  });

  it("targets only the app-promo sheet", () => {
    expect(REDDIT_APP_PROMPT_SELECTOR).toContain("configured-xpromo-modal");
    expect(REDDIT_APP_PROMPT_SELECTOR).toContain('[dialog-classname*="xpromo"]');
  });
});
