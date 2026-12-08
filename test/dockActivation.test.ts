import { describe, expect, it } from "vitest";
import { dockActivation } from "../electron/window/dockActivation";

const win = (visible: boolean, minimized = false, destroyed = false) => ({
  isDestroyed: () => destroyed,
  isVisible: () => visible,
  isMinimized: () => minimized,
});

describe("dockActivation", () => {
  it("creates a window when there is none", () => {
    expect(dockActivation(null)).toBe("create");
  });

  it("creates a window when the old one is destroyed", () => {
    expect(dockActivation(win(false, false, true))).toBe("create");
  });

  it("shows a window hidden to the menu bar (issue #175)", () => {
    expect(dockActivation(win(false))).toBe("show");
  });

  it("restores a minimized window", () => {
    expect(dockActivation(win(true, true))).toBe("show");
  });

  it("leaves a window already on screen alone", () => {
    expect(dockActivation(win(true))).toBe("none");
  });
});
