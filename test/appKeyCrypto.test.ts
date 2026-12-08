import { describe, expect, it } from "vitest";
import {
  APP_KEY_LENGTH,
  createAppKeyCrypto,
  isAppKeyCiphertext,
  newAppKey,
  parseAppKey,
} from "../electron/passcodes/appKeyCrypto";

const key = Buffer.alloc(APP_KEY_LENGTH, 7);

describe("createAppKeyCrypto", () => {
  it("round-trips a passcode, with a fresh IV each time", () => {
    const crypto = createAppKeyCrypto({ getKey: () => key });
    const a = crypto.encryptString("1234 ünï");
    const b = crypto.encryptString("1234 ünï");
    expect(a.equals(b)).toBe(false);
    expect(isAppKeyCiphertext(a)).toBe(true);
    expect(crypto.isCurrent?.(a)).toBe(true);
    expect(crypto.decryptString(a)).toBe("1234 ünï");
  });

  it("refuses another key or a tampered ciphertext", () => {
    const sealed = createAppKeyCrypto({ getKey: () => key }).encryptString("secret");
    const other = createAppKeyCrypto({ getKey: () => Buffer.alloc(APP_KEY_LENGTH, 9) });
    expect(() => other.decryptString(sealed)).toThrow();
    const tampered = Buffer.from(sealed);
    tampered[tampered.length - 1] ^= 1;
    expect(() => createAppKeyCrypto({ getKey: () => key }).decryptString(tampered)).toThrow();
  });

  it("hands the old format to the legacy decrypter", () => {
    const legacy = { decryptString: (b: Buffer) => `legacy:${b.toString()}` };
    const crypto = createAppKeyCrypto({ getKey: () => key, legacy });
    const old = Buffer.from("v10abc");
    expect(crypto.decryptString(old)).toBe("legacy:v10abc");
    expect(crypto.isCurrent?.(old)).toBe(false);
    expect(() => createAppKeyCrypto({ getKey: () => key }).decryptString(old)).toThrow();
  });
});

describe("parseAppKey", () => {
  it("accepts only a 32-byte base64 key", () => {
    const made = newAppKey();
    expect(parseAppKey(made.toString("base64"))?.equals(made)).toBe(true);
    expect(parseAppKey("")).toBeNull();
    expect(parseAppKey(Buffer.alloc(16).toString("base64"))).toBeNull();
    expect(parseAppKey(42)).toBeNull();
  });
});
