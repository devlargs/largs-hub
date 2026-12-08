import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import type { PasscodeCrypto } from "./vault";

// Passcode encryption on macOS (issue #155). Electron's safeStorage keeps its
// key in the Keychain, and because the app is unsigned, macOS asks for the
// computer's login password every time an update changes the app. Saved
// passcodes shouldn't need another password (the master password already
// guards the workspace), so on macOS they're encrypted with a random key the
// app keeps itself (AES-256-GCM). Windows keeps safeStorage: DPAPI never asks.
//
// No Electron imports, so it is unit-tested (test/appKeyCrypto.test.ts).

// Marks our own format, so a passcode safeStorage encrypted before this
// change (it starts with "v10") still decrypts, through `legacy`
const MAGIC = Buffer.from("LHK1");
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
export const APP_KEY_LENGTH = 32;

export function isAppKeyCiphertext(buffer: Buffer): boolean {
  return buffer.length >= MAGIC.length && buffer.subarray(0, MAGIC.length).equals(MAGIC);
}

export function createAppKeyCrypto(options: {
  // The 32-byte key, made and kept by the caller
  getKey: () => Buffer;
  // What encrypted passcodes before: decrypts anything not in our format
  legacy?: Pick<PasscodeCrypto, "decryptString">;
}): PasscodeCrypto {
  const { getKey, legacy } = options;
  return {
    isEncryptionAvailable: () => true,

    encryptString(value) {
      const iv = randomBytes(IV_LENGTH);
      const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
      const body = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
      return Buffer.concat([MAGIC, iv, cipher.getAuthTag(), body]);
    },

    decryptString(buffer) {
      if (!isAppKeyCiphertext(buffer)) {
        if (!legacy) throw new Error("Not encrypted by this app");
        return legacy.decryptString(buffer);
      }
      const start = MAGIC.length;
      const iv = buffer.subarray(start, start + IV_LENGTH);
      const tag = buffer.subarray(start + IV_LENGTH, start + IV_LENGTH + TAG_LENGTH);
      const body = buffer.subarray(start + IV_LENGTH + TAG_LENGTH);
      const decipher = createDecipheriv("aes-256-gcm", getKey(), iv);
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
    },

    isCurrent: isAppKeyCiphertext,
  };
}

/** The stored key, or null when it's missing or malformed (a new one is made). */
export function parseAppKey(raw: unknown): Buffer | null {
  if (typeof raw !== "string" || raw === "") return null;
  const key = Buffer.from(raw, "base64");
  return key.length === APP_KEY_LENGTH ? key : null;
}

export function newAppKey(): Buffer {
  return randomBytes(APP_KEY_LENGTH);
}
