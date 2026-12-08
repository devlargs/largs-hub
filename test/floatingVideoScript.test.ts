import { describe, expect, it } from "vitest";
import {
  DRAG_THRESHOLD_PX,
  EXIT_FLOAT_SCRIPT,
  FLOATING_VIDEO_WORLD_ID,
  buildFloatVideoScript,
  parseFloatMessage,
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

  it("embeds the token as a string literal", () => {
    expect(buildFloatVideoScript(TOKEN)).toContain(`const TOKEN = "${TOKEN}";`);
  });

  it("can't be broken out of by a token with quotes", () => {
    expect(() => parses(buildFloatVideoScript('"); alert(1); ("'))).not.toThrow();
  });

  it("only floats a video that is playing", () => {
    expect(buildFloatVideoScript(TOKEN)).toContain(
      "if (!video || video.paused || video.ended || video.readyState < 2) return false;",
    );
  });

  it("stays in the page: no system Picture-in-Picture window", () => {
    const script = buildFloatVideoScript(TOKEN);
    expect(script).not.toContain("requestPictureInPicture");
    expect(script).toContain("video.showPopover();");
    expect(EXIT_FLOAT_SCRIPT).not.toContain("exitPictureInPicture");
  });

  it("never uses innerHTML (YouTube enforces Trusted Types)", () => {
    expect(buildFloatVideoScript(TOKEN)).not.toContain("innerHTML");
  });

  it("reports back, close and drags with the token", () => {
    const script = buildFloatVideoScript(TOKEN);
    expect(script).toContain("() => console.debug(TOKEN)");
    expect(script).toContain('console.debug(TOKEN + ":closed");');
    expect(script).toContain('console.debug(TOKEN + ":move:" + pending.dx + "," + pending.dy);');
    expect(script).toContain(`const click = press.moved < ${DRAG_THRESHOLD_PX};`);
  });

  it("undoes everything it adds", () => {
    expect(EXIT_FLOAT_SCRIPT).toContain('document.getElementById("__largs_float_controls")');
    expect(EXIT_FLOAT_SCRIPT).toContain('video.removeAttribute("data-largs-float");');
    expect(EXIT_FLOAT_SCRIPT).toContain(
      'document.getElementById("__largs_float_style")?.remove();',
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

describe("parseFloatMessage", () => {
  it("reads back, close and move reports for the current float", () => {
    expect(parseFloatMessage("tok", "tok")).toEqual({ kind: "back" });
    expect(parseFloatMessage("tok:closed", "tok")).toEqual({ kind: "closed" });
    expect(parseFloatMessage("tok:move:-12,7.5", "tok")).toEqual({
      kind: "move",
      dx: -12,
      dy: 7.5,
    });
  });

  it("ignores other lines, partial matches and a float that is over", () => {
    expect(parseFloatMessage("tok and more", "tok")).toBeNull();
    expect(parseFloatMessage("other", "tok")).toBeNull();
    expect(parseFloatMessage("other:closed", "tok")).toBeNull();
    expect(parseFloatMessage("tok", undefined)).toBeNull();
    expect(parseFloatMessage("", "")).toBeNull();
    expect(parseFloatMessage(42, "tok")).toBeNull();
  });

  it("rejects malformed moves", () => {
    expect(parseFloatMessage("tok:move:1", "tok")).toBeNull();
    expect(parseFloatMessage("tok:move:1,2,3", "tok")).toBeNull();
    expect(parseFloatMessage("tok:move:a,b", "tok")).toBeNull();
    expect(parseFloatMessage("tok:move:Infinity,1", "tok")).toBeNull();
    expect(parseFloatMessage("tok:move:,", "tok")).toBeNull();
  });
});
