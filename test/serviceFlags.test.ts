import { describe, expect, it } from "vitest";
import {
  applyServicePatch,
  enableToggleNeedsConfirm,
  nextBlurWhenInactive,
  nextCameraAllowed,
  nextEnabled,
  nextHidden,
  nextMicrophoneAllowed,
  isPageAudioMuted,
  isSoundSilenced,
  nextMuted,
  nextNotificationsEnabled,
  nextPrivacyMode,
  showsWebView,
} from "../electron/serviceFlags";
import type { Service } from "../electron/shared/types";

const service = (overrides: Partial<Service> = {}): Service => ({
  id: "a",
  name: "A",
  url: "https://a.test",
  icon: "",
  color: "#888888",
  notificationCount: 0,
  ...overrides,
});

const list = (): Service[] => [service(), service({ id: "b", name: "B" })];

describe("applyServicePatch", () => {
  it("merges the patch into the matching service only", () => {
    const updated = applyServicePatch(list(), "a", () => ({ muted: true }));
    expect(updated?.[0].muted).toBe(true);
    expect(updated?.[1].muted).toBeUndefined();
  });

  it("leaves the other fields of the patched service alone", () => {
    const updated = applyServicePatch(list(), "a", () => ({ muted: true }));
    expect(updated?.[0].name).toBe("A");
    expect(updated?.[0].url).toBe("https://a.test");
  });

  it("preserves order", () => {
    const updated = applyServicePatch(list(), "b", () => ({ muted: true }));
    expect(updated?.map((s) => s.id)).toEqual(["a", "b"]);
  });

  it("does not mutate the list it was given", () => {
    const original = list();
    applyServicePatch(original, "a", () => ({ muted: true }));
    expect(original[0].muted).toBeUndefined();
  });

  it("returns null when the service is gone", () => {
    expect(applyServicePatch(list(), "missing", () => ({ muted: true }))).toBeNull();
    expect(applyServicePatch([], "a", () => ({ muted: true }))).toBeNull();
  });

  it("hands the patch the current service, not a stale copy", () => {
    // The bug this guards: a native menu opens while muted is false, the
    // service is muted elsewhere, then the menu item fires. It must toggle from
    // the value in the list, not the one the menu captured.
    const current = [service({ muted: true })];
    const updated = applyServicePatch(current, "a", nextMuted);
    expect(updated?.[0].muted).toBe(false);
  });
});

describe("flag toggles", () => {
  it("treats a missing enabled as enabled, so the first toggle disables", () => {
    expect(nextEnabled(service())).toEqual({ enabled: false });
    expect(nextEnabled(service({ enabled: true }))).toEqual({ enabled: false });
    expect(nextEnabled(service({ enabled: false }))).toEqual({ enabled: true });
  });

  it("treats a missing hidden as shown, so the first toggle hides", () => {
    expect(nextHidden(service())).toEqual({ hidden: true });
    expect(nextHidden(service({ hidden: true }))).toEqual({ hidden: false });
  });

  it("treats a missing notificationsEnabled as on", () => {
    expect(nextNotificationsEnabled(service())).toEqual({ notificationsEnabled: false });
    expect(nextNotificationsEnabled(service({ notificationsEnabled: false }))).toEqual({
      notificationsEnabled: true,
    });
  });

  it("treats the opt-in flags as off when missing", () => {
    expect(nextMuted(service())).toEqual({ muted: true });
    expect(nextBlurWhenInactive(service())).toEqual({ blurWhenInactive: true });
    expect(nextPrivacyMode(service())).toEqual({ privacyMode: true });
  });

  it("round-trips: toggling twice restores the original value", () => {
    const cases = [
      [nextMuted, "muted"],
      [nextEnabled, "enabled"],
      [nextPrivacyMode, "privacyMode"],
      [nextBlurWhenInactive, "blurWhenInactive"],
      [nextNotificationsEnabled, "notificationsEnabled"],
    ] as const;
    for (const [toggle, field] of cases) {
      // Start from an explicit value so "missing" defaulting isn't in play.
      const start = service({ [field]: true });
      const once = { ...start, ...toggle(start) };
      const twice = { ...once, ...toggle(once) };
      expect(once[field]).toBe(false);
      expect(twice[field]).toBe(true);
    }
  });

  it("returns only the field it owns", () => {
    expect(Object.keys(nextMuted(service()))).toEqual(["muted"]);
    expect(Object.keys(nextEnabled(service()))).toEqual(["enabled"]);
  });
});

describe("nextCameraAllowed / nextMicrophoneAllowed", () => {
  it("flips what the switch shows, starting from the service's default", () => {
    // Messenger defaults on, so the first toggle turns it off...
    const messenger = service({ url: "https://www.messenger.com" });
    expect(nextCameraAllowed(messenger)).toEqual({ cameraAllowed: false });
    expect(nextMicrophoneAllowed(messenger)).toEqual({ microphoneAllowed: false });
    // ...and a custom service defaults off, so the first toggle turns it on.
    expect(nextCameraAllowed(service())).toEqual({ cameraAllowed: true });
    expect(nextMicrophoneAllowed(service())).toEqual({ microphoneAllowed: true });
  });

  it("flips an explicit value", () => {
    expect(nextCameraAllowed(service({ cameraAllowed: true }))).toEqual({ cameraAllowed: false });
    expect(
      nextMicrophoneAllowed(
        service({ url: "https://www.messenger.com", microphoneAllowed: false }),
      ),
    ).toEqual({ microphoneAllowed: true });
  });

  it("each flips only its own device", () => {
    const s = service({ cameraAllowed: true, microphoneAllowed: false });
    expect(Object.keys(nextCameraAllowed(s))).toEqual(["cameraAllowed"]);
    expect(Object.keys(nextMicrophoneAllowed(s))).toEqual(["microphoneAllowed"]);
  });
});

describe("enableToggleNeedsConfirm", () => {
  it("asks before disabling a service with automation, since disabling ends it", () => {
    expect(enableToggleNeedsConfirm(service(), true)).toBe(true);
    expect(enableToggleNeedsConfirm(service({ enabled: true }), true)).toBe(true);
  });

  it("disables without asking when nothing is running", () => {
    expect(enableToggleNeedsConfirm(service(), false)).toBe(false);
  });

  it("never asks when enabling", () => {
    expect(enableToggleNeedsConfirm(service({ enabled: false }), true)).toBe(false);
  });
});

// Switching to a service that gets no web view has to hide the current one and
// hand the keyboard to the UI, or Ctrl+1-9 stops working from there.
describe("showsWebView", () => {
  it("is true for an enabled web service", () => {
    expect(showsWebView(service())).toBe(true);
    expect(showsWebView(service({ enabled: true }))).toBe(true);
  });

  it("is false for a disabled service", () => {
    expect(showsWebView(service({ enabled: false }))).toBe(false);
  });

  it("is false for an internal service", () => {
    expect(showsWebView(service({ type: "notion-notes" }))).toBe(false);
  });

  it("is false for a service that isn't there", () => {
    expect(showsWebView(undefined)).toBe(false);
  });
});

// Nothing behind the lock screen may chime, whatever its Sound switch says.
describe("isSoundSilenced", () => {
  it("follows the Sound switch while unlocked", () => {
    expect(isSoundSilenced(service(), false)).toBe(false);
    expect(isSoundSilenced(service({ muted: false }), false)).toBe(false);
    expect(isSoundSilenced(service({ muted: true }), false)).toBe(true);
  });

  it("silences every service while the workspace is locked", () => {
    expect(isSoundSilenced(service(), true)).toBe(true);
    expect(isSoundSilenced(service({ muted: false }), true)).toBe(true);
    expect(isSoundSilenced(service({ muted: true }), true)).toBe(true);
  });

  it("treats a service that isn't there as unmuted", () => {
    expect(isSoundSilenced(undefined, false)).toBe(false);
    expect(isSoundSilenced(undefined, true)).toBe(true);
  });
});

// Page audio follows the same rule, except for a video that was floating when
// the workspace locked: it plays on, and is heard, behind the lock (issue #201).
describe("isPageAudioMuted", () => {
  it("follows the Sound switch while unlocked", () => {
    expect(isPageAudioMuted(service(), false, false)).toBe(false);
    expect(isPageAudioMuted(service({ muted: true }), false, false)).toBe(true);
  });

  it("mutes every service while locked", () => {
    expect(isPageAudioMuted(service(), true, false)).toBe(true);
    expect(isPageAudioMuted(service({ muted: true }), true, false)).toBe(true);
  });

  it("lets a video playing through the lock be heard, unless its Sound is off", () => {
    expect(isPageAudioMuted(service(), true, true)).toBe(false);
    expect(isPageAudioMuted(service({ muted: true }), true, true)).toBe(true);
  });
});
