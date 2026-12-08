import { describe, expect, it } from "vitest";
import { secondInstanceAction } from "../electron/window/secondInstance";

const win = (destroyed: boolean) => ({ isDestroyed: () => destroyed });

describe("secondInstanceAction", () => {
  it("opens a window when the running copy has none (macOS after closing it)", () => {
    expect(secondInstanceAction(null)).toBe("create");
  });

  it("opens a window when the old one is destroyed", () => {
    expect(secondInstanceAction(win(true))).toBe("create");
  });

  it("brings an existing window to the front, even one already visible", () => {
    expect(secondInstanceAction(win(false))).toBe("show");
  });
});
