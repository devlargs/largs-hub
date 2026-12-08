import { describe, expect, it } from "vitest";
import {
  PLATFORM_TASK_TYPES,
  automationPlatformFor,
  platformSupports,
} from "../electron/shared/automationPlatform";

describe("automationPlatformFor", () => {
  it("recognises Messenger and WhatsApp hosts", () => {
    expect(automationPlatformFor("https://www.messenger.com/t/123")).toBe("messenger");
    expect(automationPlatformFor("https://web.whatsapp.com")).toBe("whatsapp");
    expect(automationPlatformFor("https://whatsapp.com")).toBe("whatsapp");
  });

  it("rejects lookalike hosts and other services", () => {
    expect(automationPlatformFor("https://evilwhatsapp.com")).toBeNull();
    expect(automationPlatformFor("https://whatsapp.com.example.org")).toBeNull();
    expect(automationPlatformFor("https://mail.google.com/whatsapp")).toBeNull();
    expect(automationPlatformFor("not a url")).toBeNull();
  });

  it("matches Messenger only on messenger.com and its subdomains", () => {
    expect(automationPlatformFor("https://messenger.com")).toBe("messenger");
    expect(automationPlatformFor("https://WWW.Messenger.com/t/1")).toBe("messenger");
    expect(automationPlatformFor("https://notmessenger.example.com")).toBeNull();
    expect(automationPlatformFor("https://messenger.example.org")).toBeNull();
    expect(automationPlatformFor("https://messenger.com.example.org")).toBeNull();
    expect(automationPlatformFor("https://evilmessenger.com")).toBeNull();
  });
});

describe("platformSupports", () => {
  it("gives WhatsApp the same tasks as Messenger", () => {
    expect(PLATFORM_TASK_TYPES.whatsapp).toEqual(PLATFORM_TASK_TYPES.messenger);
    expect(platformSupports("whatsapp", "startCallCycle")).toBe(true);
    expect(platformSupports("whatsapp", "sendChatMessage")).toBe(true);
    expect(platformSupports("whatsapp", "sendRandomFromList")).toBe(true);
  });

  it("gives Messenger every task", () => {
    expect(platformSupports("messenger", "startCallCycle")).toBe(true);
    expect(platformSupports("messenger", "sendRandomFromList")).toBe(true);
  });
});
