// The patterns a privacy cover can carry (Settings → Privacy → Cover pattern).
// Shared by main, which bakes the CSS into the injected cover script, and the
// renderer, which lists them and draws a swatch of each. Pure values only.
//
// No single quotes anywhere in the CSS: main embeds it in a single-quoted
// string inside the page script (test/privacyPatterns.test.ts checks).

export type PrivacyPatternId = "none" | "diagonal" | "crosshatch" | "lines" | "grid" | "dots";

export interface PrivacyPattern {
  id: PrivacyPatternId;
  label: string;
  // CSS background-image, "" for no pattern
  image: string;
  // CSS background-size, "" for the image's own tiling
  size: string;
}

const TINT = "rgba(205,214,244,0.06)";
const DOT_TINT = "rgba(205,214,244,0.09)";

export const PRIVACY_PATTERNS: readonly PrivacyPattern[] = [
  { id: "none", label: "No pattern", image: "", size: "" },
  {
    id: "diagonal",
    label: "Diagonal stripes",
    image: `repeating-linear-gradient(45deg,${TINT} 0 2px,transparent 2px 14px)`,
    size: "",
  },
  {
    id: "crosshatch",
    label: "Crosshatch",
    image:
      `repeating-linear-gradient(45deg,${TINT} 0 2px,transparent 2px 14px),` +
      `repeating-linear-gradient(-45deg,${TINT} 0 2px,transparent 2px 14px)`,
    size: "",
  },
  {
    id: "lines",
    label: "Horizontal lines",
    image: `repeating-linear-gradient(0deg,${TINT} 0 2px,transparent 2px 12px)`,
    size: "",
  },
  {
    id: "grid",
    label: "Grid",
    image:
      `linear-gradient(${TINT} 1px,transparent 1px),` +
      `linear-gradient(90deg,${TINT} 1px,transparent 1px)`,
    size: "16px 16px",
  },
  {
    id: "dots",
    label: "Dots",
    image: `radial-gradient(${DOT_TINT} 1.5px,transparent 1.5px)`,
    size: "12px 12px",
  },
];

export const DEFAULT_PRIVACY_PATTERN: PrivacyPatternId = "diagonal";

/** A stored or synced value as a known pattern id, the default otherwise. */
export function sanitizePrivacyPattern(raw: unknown): PrivacyPatternId {
  return PRIVACY_PATTERNS.find((p) => p.id === raw)?.id ?? DEFAULT_PRIVACY_PATTERN;
}

export function getPrivacyPattern(id: unknown): PrivacyPattern {
  const safe = sanitizePrivacyPattern(id);
  return PRIVACY_PATTERNS.find((p) => p.id === safe)!;
}

/** The background declarations for a cover, "" for no pattern. */
export function privacyPatternCss(id: unknown): string {
  const { image, size } = getPrivacyPattern(id);
  if (!image) return "";
  return `background-image:${image};` + (size ? `background-size:${size};` : "");
}
