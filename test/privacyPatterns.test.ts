import { describe, expect, it } from "vitest";
import {
  DEFAULT_PRIVACY_PATTERN,
  PRIVACY_PATTERNS,
  getPrivacyPattern,
  privacyPatternCss,
  sanitizePrivacyPattern,
} from "../electron/shared/privacyPatterns";

describe("privacy patterns", () => {
  it("offers No pattern first and diagonal stripes by default", () => {
    expect(PRIVACY_PATTERNS[0]).toMatchObject({ id: "none", label: "No pattern", image: "" });
    expect(DEFAULT_PRIVACY_PATTERN).toBe("diagonal");
  });

  it("has unique ids and no single quotes in any CSS", () => {
    const ids = PRIVACY_PATTERNS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PRIVACY_PATTERNS) {
      expect(p.image).not.toContain("'");
      expect(p.size).not.toContain("'");
    }
  });

  it("sanitizes unknown values to the default", () => {
    expect(sanitizePrivacyPattern("grid")).toBe("grid");
    expect(sanitizePrivacyPattern("plaid")).toBe("diagonal");
    expect(sanitizePrivacyPattern(undefined)).toBe("diagonal");
    expect(getPrivacyPattern(42).id).toBe("diagonal");
  });

  it("builds the background declarations", () => {
    expect(privacyPatternCss("none")).toBe("");
    expect(privacyPatternCss("diagonal")).toBe(
      "background-image:repeating-linear-gradient(45deg,rgba(205,214,244,0.06) 0 2px,transparent 2px 14px);",
    );
    expect(privacyPatternCss("dots")).toContain("background-size:12px 12px;");
  });
});
