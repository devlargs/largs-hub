import { describe, expect, it } from "vitest";
import {
  BACK_TO_TAB_SETTLE_MS,
  EXIT_FLOAT_SCRIPT,
  FLOATING_VIDEO_WORLD_ID,
  buildFloatVideoScript,
  isBackToTabMessage,
  isPlayerClosedMessage,
} from "../electron/serviceViews/floatingVideoScript";
import { PASSCODE_OFFER_WORLD_ID } from "../electron/serviceViews/passcodeOfferScript";

// Injected scripts fail silently, so parse them and pin their text.
const parses = (code: string) => new Function(code);

describe("floating video scripts", () => {
  const TOKEN = "__largs_float_abc__";

  it("parses", () => {
    expect(() => parses(buildFloatVideoScript(TOKEN))).not.toThrow();
    expect(() => parses(EXIT_FLOAT_SCRIPT)).not.toThrow();
  });

  it("embeds the token as a string literal and waits for the close button's pause", () => {
    const script = buildFloatVideoScript(TOKEN);
    expect(script).toContain(`const TOKEN = "${TOKEN}";`);
    expect(script).toContain(`}, ${BACK_TO_TAB_SETTLE_MS});`);
    expect(script).toContain("if (!video.paused && !video.ended) console.debug(TOKEN);");
  });

  it("reports the close button too, so the float ends when the player is closed", () => {
    expect(buildFloatVideoScript(TOKEN)).toContain('else console.debug(TOKEN + ":closed");');
  });

  it("can't be broken out of by a token with quotes", () => {
    expect(() => parses(buildFloatVideoScript('"); alert(1); ("'))).not.toThrow();
  });

  it("only floats a video that is playing", () => {
    expect(buildFloatVideoScript(TOKEN)).toContain(
      "if (!video || video.paused || video.ended || video.readyState < 2) return false;",
    );
  });

  it("runs in its own isolated world", () => {
    expect(FLOATING_VIDEO_WORLD_ID).not.toBe(0);
    expect(FLOATING_VIDEO_WORLD_ID).not.toBe(999);
    expect(FLOATING_VIDEO_WORLD_ID).not.toBe(PASSCODE_OFFER_WORLD_ID);
  });

  it("matches snapshots", () => {
    expect(buildFloatVideoScript(TOKEN)).toMatchSnapshot();
    expect(EXIT_FLOAT_SCRIPT).toMatchSnapshot();
  });
});

describe("isBackToTabMessage", () => {
  it("accepts exactly the current float's token", () => {
    expect(isBackToTabMessage("tok", "tok")).toBe(true);
  });

  it("ignores other lines, partial matches and a float that is over", () => {
    expect(isBackToTabMessage("tok and more", "tok")).toBe(false);
    expect(isBackToTabMessage("other", "tok")).toBe(false);
    expect(isBackToTabMessage("tok", undefined)).toBe(false);
    expect(isBackToTabMessage("", "")).toBe(false);
    expect(isBackToTabMessage(42, "tok")).toBe(false);
  });
});

describe("isPlayerClosedMessage", () => {
  it("accepts exactly the current float's close line", () => {
    expect(isPlayerClosedMessage("tok:closed", "tok")).toBe(true);
  });

  it("never mistakes back to tab for a close, or a close for back to tab", () => {
    expect(isPlayerClosedMessage("tok", "tok")).toBe(false);
    expect(isBackToTabMessage("tok:closed", "tok")).toBe(false);
  });

  it("ignores other lines and a float that is over", () => {
    expect(isPlayerClosedMessage("other:closed", "tok")).toBe(false);
    expect(isPlayerClosedMessage("tok:closed", undefined)).toBe(false);
    expect(isPlayerClosedMessage(":closed", "")).toBe(false);
    expect(isPlayerClosedMessage(42, "tok")).toBe(false);
  });
});
