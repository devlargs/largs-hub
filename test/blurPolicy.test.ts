import { describe, expect, it } from "vitest";
import { shouldBlurOnLoad } from "../electron/serviceViews/blurPolicy";

const base = {
  serviceId: "a",
  activeServiceId: "a",
  windowFocused: false,
  blurWhenInactive: true,
};

describe("shouldBlurOnLoad", () => {
  it("re-blurs the active service when its page loads in an unfocused window", () => {
    expect(shouldBlurOnLoad(base)).toBe(true);
  });

  it("leaves the page unblurred while the window has focus", () => {
    expect(shouldBlurOnLoad({ ...base, windowFocused: true })).toBe(false);
  });

  it("leaves the page unblurred when Blur when inactive is off", () => {
    expect(shouldBlurOnLoad({ ...base, blurWhenInactive: false })).toBe(false);
  });

  it("ignores a service that isn't the active one", () => {
    expect(shouldBlurOnLoad({ ...base, activeServiceId: "b" })).toBe(false);
    expect(shouldBlurOnLoad({ ...base, activeServiceId: null })).toBe(false);
  });
});
