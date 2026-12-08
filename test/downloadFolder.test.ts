import fs from "fs";
import os from "os";
import path from "path";
import { describe, expect, it, vi } from "vitest";
import { isExistingDirectory, resolveDownloadFolder } from "../electron/downloadFolder";

function deps(stored: string, present: boolean, picked: string | null) {
  return {
    stored,
    isDirectory: vi.fn(() => present),
    pickFolder: vi.fn(() => picked),
    saveFolder: vi.fn(),
  };
}

describe("resolveDownloadFolder", () => {
  it("leaves the save dialog to Chromium when no folder is set", () => {
    const d = deps("", false, "/picked");
    expect(resolveDownloadFolder(d)).toEqual({ folder: null, missing: false });
    expect(d.pickFolder).not.toHaveBeenCalled();
  });

  it("uses the chosen folder when it exists", () => {
    const d = deps("/dl", true, "/picked");
    expect(resolveDownloadFolder(d)).toEqual({ folder: "/dl", missing: false });
    expect(d.pickFolder).not.toHaveBeenCalled();
    expect(d.saveFolder).not.toHaveBeenCalled();
  });

  it("asks for a new folder when the chosen one is missing, and keeps the pick", () => {
    const d = deps(String.raw`E:\Downloads`, false, String.raw`D:\New`);
    expect(resolveDownloadFolder(d)).toEqual({ folder: String.raw`D:\New`, missing: true });
    expect(d.pickFolder).toHaveBeenCalledWith(String.raw`E:\Downloads`);
    expect(d.saveFolder).toHaveBeenCalledWith(String.raw`D:\New`);
  });

  it("falls back to the save dialog when the picker is cancelled", () => {
    const d = deps("/Volumes/USB/dl", false, null);
    expect(resolveDownloadFolder(d)).toEqual({ folder: null, missing: true });
    expect(d.saveFolder).not.toHaveBeenCalled();
  });
});

describe("isExistingDirectory", () => {
  it("is true for a folder and false for a missing path or a file", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "largs-dl-"));
    const file = path.join(dir, "a.txt");
    fs.writeFileSync(file, "x");
    try {
      expect(isExistingDirectory(dir)).toBe(true);
      expect(isExistingDirectory(file)).toBe(false);
      expect(isExistingDirectory(path.join(dir, "gone"))).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
