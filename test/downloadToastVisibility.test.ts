import { EventEmitter } from "node:events";
import { describe, expect, it } from "vitest";
import {
  bindDownloadToastVisibility,
  toastsVisibleFor,
} from "../electron/window/downloadToastVisibility";

// A stand-in for the main BrowserWindow: the events it emits and the state it reports.
class FakeWindow extends EventEmitter {
  visible = true;
  minimized = false;
  isVisible = () => this.visible;
  isMinimized = () => this.minimized;
}

function setup() {
  const win = new FakeWindow();
  const calls: boolean[] = [];
  bindDownloadToastVisibility(win, (visible) => calls.push(visible));
  return { win, calls };
}

describe("toastsVisibleFor", () => {
  it("shows the alert only for a visible, unminimized window", () => {
    expect(toastsVisibleFor({ visible: true, minimized: false })).toBe(true);
    expect(toastsVisibleFor({ visible: true, minimized: true })).toBe(false);
    expect(toastsVisibleFor({ visible: false, minimized: false })).toBe(false);
    expect(toastsVisibleFor({ visible: false, minimized: true })).toBe(false);
  });
});

describe("bindDownloadToastVisibility", () => {
  it("hides on minimize and shows on restore", () => {
    const { win, calls } = setup();
    win.minimized = true;
    win.emit("minimize");
    win.minimized = false;
    win.emit("restore");
    expect(calls).toEqual([false, true]);
  });

  it("hides when the window is closed to the tray and shows when it comes back", () => {
    const { win, calls } = setup();
    win.visible = false;
    win.emit("hide"); // close to tray / tray "Hide window"
    win.visible = true;
    win.emit("show");
    expect(calls).toEqual([false, true]);
  });

  it("stays hidden through minimize to tray until the window is shown", () => {
    const { win, calls } = setup();
    win.minimized = true;
    win.emit("minimize");
    win.visible = false;
    win.emit("hide");
    // showMainWindow(): restore() while still hidden, then show()
    win.minimized = false;
    win.emit("restore");
    win.visible = true;
    win.emit("show");
    expect(calls).toEqual([false, false, false, true]);
  });
});
