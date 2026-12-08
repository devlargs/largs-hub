import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

// The tray assets (issue #195): every icon needs a 16 px base and a 32 px @2x,
// and the macOS one has to be named "...Template" to be a template image.

const dir = path.join(__dirname, "..", "assets", "tray");

function pngSize(file: string): { width: number; height: number } {
  const buf = readFileSync(path.join(dir, file));
  expect(buf.subarray(1, 4).toString("ascii")).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe("tray icon assets", () => {
  for (const name of ["tray", "trayUnread", "trayTemplate"]) {
    it(`${name} has a 16 px base and a 32 px @2x`, () => {
      expect(pngSize(`${name}.png`)).toEqual({ width: 16, height: 16 });
      expect(pngSize(`${name}@2x.png`)).toEqual({ width: 32, height: 32 });
    });
  }
});
