import { describe, expect, it } from "vitest";
import {
  isWorkspaceTooLarge,
  MAX_WORKSPACE_BYTES,
  workspaceSizeBytes,
} from "../src/lib/cloud-sync/workspaceSize";

describe("workspaceSizeBytes", () => {
  it("counts ASCII JSON one byte per character", () => {
    expect(workspaceSizeBytes({ a: "abc" })).toBe('{"a":"abc"}'.length);
  });

  it("counts CJK characters as 3 bytes and emoji as 4", () => {
    // '{"m":""}' is 8 bytes; 中文 is 2 × 3, 😀 is 4 (2 UTF-16 code units).
    expect(workspaceSizeBytes({ m: "中文" })).toBe(8 + 6);
    expect(workspaceSizeBytes({ m: "😀" })).toBe(8 + 4);
  });
});

describe("isWorkspaceTooLarge", () => {
  it("accepts a workspace at the limit and refuses one past it", () => {
    const overhead = workspaceSizeBytes({ m: "" });
    const atLimit = { m: "a".repeat(MAX_WORKSPACE_BYTES - overhead) };
    expect(isWorkspaceTooLarge(atLimit)).toBe(false);
    expect(isWorkspaceTooLarge({ m: "a".repeat(MAX_WORKSPACE_BYTES - overhead + 1) })).toBe(true);
  });

  it("refuses non-ASCII text that is under the limit in characters but over it in bytes", () => {
    const workspace = { m: "中".repeat(400_000) };
    expect(JSON.stringify(workspace).length).toBeLessThan(MAX_WORKSPACE_BYTES);
    expect(isWorkspaceTooLarge(workspace)).toBe(true);
  });
});
