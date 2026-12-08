import { describe, expect, it } from "vitest";
import { keychainSwitches } from "../electron/macKeychainPolicy";

describe("keychainSwitches", () => {
  it("keeps macOS out of the Keychain", () => {
    expect(keychainSwitches("darwin")).toEqual(["use-mock-keychain"]);
  });

  it("changes nothing on Windows or Linux", () => {
    expect(keychainSwitches("win32")).toEqual([]);
    expect(keychainSwitches("linux")).toEqual([]);
  });
});
