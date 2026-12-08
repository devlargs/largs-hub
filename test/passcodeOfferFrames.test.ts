import { describe, expect, it, vi } from "vitest";
import {
  buildPasscodeOfferFrameScript,
  buildPasscodeOfferScript,
  parseLoginFieldFocus,
} from "../electron/serviceViews/passcodeOfferScript";

// Runs the offer scripts against a tiny fake DOM, one per frame, wired up the
// way a real page nests iframes, so the relay up the frame chain is exercised
// (issue #200).

const TOKEN = "__largs_passcode_frames__";

type Listener = (event: Record<string, unknown>) => void;

class Emitter {
  private listeners = new Map<string, Listener[]>();
  addEventListener(type: string, fn: Listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  emit(type: string, event: Record<string, unknown>) {
    for (const fn of this.listeners.get(type) ?? []) fn(event);
  }
}

class FakeInput {
  disabled = false;
  readOnly = false;
  offsetParent = {};
  form = null;
  autocomplete = "";
  id = "";
  placeholder = "";
  constructor(
    public type: string,
    public name: string,
    private rect: { left: number; bottom: number },
  ) {}
  getAttribute() {
    return null;
  }
  getBoundingClientRect() {
    return this.rect;
  }
}

interface FakeFrameElement {
  contentWindow: unknown;
  clientLeft: number;
  clientTop: number;
  getBoundingClientRect(): { left: number; top: number };
}

class FakeFrame {
  window = new Emitter() as Emitter & { parent: unknown; __largsPasscodeOffer?: boolean };
  document = new Emitter() as Emitter & {
    querySelector(selector: string): unknown;
    querySelectorAll(selector: string): FakeFrameElement[];
  };
  frames: FakeFrameElement[] = [];
  console = { debug: vi.fn() };

  constructor(parent?: FakeFrame) {
    // A child's window.parent posts into the parent's window with the child as source
    this.window.parent = parent
      ? {
          postMessage: (data: unknown) =>
            parent.window.emit("message", { data, source: this.window }),
        }
      : this.window;
    this.document.querySelector = () => ({});
    this.document.querySelectorAll = () => this.frames;
  }

  /** Adds `child` as an iframe of this frame at the given place. */
  embed(child: FakeFrame, left: number, top: number, border = 0) {
    this.frames.push({
      contentWindow: child.window,
      clientLeft: border,
      clientTop: border,
      getBoundingClientRect: () => ({ left, top }),
    });
  }

  run(code: string) {
    new Function("window", "document", "console", "HTMLInputElement", "getComputedStyle", code)(
      this.window,
      this.document,
      this.console,
      FakeInput,
      () => ({
        paddingLeft: "3px",
        paddingTop: "4px",
      }),
    );
  }

  focus(input: FakeInput) {
    this.document.emit("focusin", { target: input });
  }
}

const reported = (top: FakeFrame) =>
  top.console.debug.mock.calls.map(([line]) => parseLoginFieldFocus(String(line), TOKEN));

function page() {
  const top = new FakeFrame();
  top.run(buildPasscodeOfferScript(TOKEN));
  return top;
}

describe("passcode offer in frames", () => {
  it("reports a password field inside an iframe at its place in the whole page", () => {
    const top = page();
    const frame = new FakeFrame(top);
    top.embed(frame, 100, 50, 2);
    frame.run(buildPasscodeOfferFrameScript());

    frame.focus(new FakeInput("password", "pw", { left: 10, bottom: 30 }));

    // 10 + 100 + 2 (border) + 3 (padding), 30 + 50 + 2 + 4
    expect(reported(top)).toEqual([{ kind: "password", x: 115, y: 86 }]);
    expect(frame.console.debug).not.toHaveBeenCalled();
  });

  it("adds every level's offset for a frame nested in a frame", () => {
    const top = page();
    const outer = new FakeFrame(top);
    const inner = new FakeFrame(outer);
    top.embed(outer, 100, 50);
    outer.embed(inner, 20, 10);
    outer.run(buildPasscodeOfferFrameScript());
    inner.run(buildPasscodeOfferFrameScript());

    inner.focus(new FakeInput("email", "email", { left: 5, bottom: 15 }));

    // 5 + (20 + 3) + (100 + 3), 15 + (10 + 4) + (50 + 4)
    expect(reported(top)).toEqual([{ kind: "username", x: 131, y: 83 }]);
  });

  it("still reports a field in the top page directly", () => {
    const top = page();
    top.focus(new FakeInput("password", "pw", { left: 7, bottom: 9 }));
    expect(reported(top)).toEqual([{ kind: "password", x: 7, y: 9 }]);
  });

  it("reports a field in a frame only once per page load", () => {
    const top = page();
    const frame = new FakeFrame(top);
    top.embed(frame, 0, 0);
    frame.run(buildPasscodeOfferFrameScript());
    const field = new FakeInput("password", "pw", { left: 1, bottom: 1 });

    frame.focus(field);
    frame.focus(field);

    expect(top.console.debug).toHaveBeenCalledTimes(1);
  });

  it("ignores reports that don't come from one of its own frames", () => {
    const top = page();
    const report = { __largsPasscodeField: 1, kind: "password", x: 1, y: 1 };

    top.window.emit("message", { data: report, source: top.window });
    top.window.emit("message", { data: report, source: new FakeFrame().window });

    expect(top.console.debug).not.toHaveBeenCalled();
  });

  it("ignores malformed reports from a frame", () => {
    const top = page();
    const frame = new FakeFrame(top);
    top.embed(frame, 0, 0);
    const send = (data: unknown) => top.window.emit("message", { data, source: frame.window });

    send({ __largsPasscodeField: 1, kind: "credit-card", x: 1, y: 1 });
    send({ __largsPasscodeField: 1, kind: "password", x: "1", y: 1 });
    send({ __largsPasscodeField: 1, kind: "password", x: 1, y: Infinity });
    send({ kind: "password", x: 1, y: 1 });
    send("password");

    expect(top.console.debug).not.toHaveBeenCalled();
  });

  it("does nothing in a frame script run in a top-level window", () => {
    const lone = new FakeFrame();
    lone.run(buildPasscodeOfferFrameScript());
    expect(() => lone.focus(new FakeInput("password", "pw", { left: 1, bottom: 1 }))).not.toThrow();
    expect(lone.console.debug).not.toHaveBeenCalled();
  });

  it("builds a frame script that parses and carries no token", () => {
    const code = buildPasscodeOfferFrameScript();
    expect(() => new Function(code)).not.toThrow();
    expect(code).not.toContain("__largs_passcode_");
  });
});
