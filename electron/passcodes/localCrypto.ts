import { safeStorage } from "electron";
import { store } from "../store";
import { createAppKeyCrypto, newAppKey, parseAppKey } from "./appKeyCrypto";
import type { PasscodeCrypto } from "./vault";

// What encrypts passcodes (and the account's passcode key) on this computer.
// Windows: safeStorage (DPAPI), which never asks for anything. macOS: a key the
// app keeps in its own store (appKeyCrypto.ts), because safeStorage's Keychain
// item makes an unsigned app ask for the login password after every update
// (issue #155). Passcodes saved through the Keychain before move to the app's
// key the first time each one is read; since the app stopped using the real
// Keychain (macKeychainPolicy.ts, #158) an old one that can't be read is skipped.

let appKey: Buffer | null = null;

function getAppKey(): Buffer {
  if (appKey) return appKey;
  const stored = parseAppKey(store.get("localPasscodeKey"));
  if (stored) return (appKey = stored);
  const made = newAppKey();
  store.set("localPasscodeKey", made.toString("base64"));
  return (appKey = made);
}

export const localCrypto: PasscodeCrypto =
  process.platform === "darwin"
    ? createAppKeyCrypto({ getKey: getAppKey, legacy: safeStorage })
    : safeStorage;
