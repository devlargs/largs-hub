// Why Largs Hub stays out of the macOS Keychain (issue #158).
//
// Chromium encrypts every service's cookies (its logins) with a key it keeps
// in the Keychain item "Largs Hub Safe Storage", the same item Electron's
// safeStorage uses. The app is unsigned, so each update looks like a different
// app to the Keychain, and macOS asks for the login password at the next
// launch. Moving passcodes off the Keychain (#155) didn't stop it, because the
// cookie store still read the item on every launch.
//
// `--use-mock-keychain` makes Chromium keep that key in memory instead, so the
// Keychain is never touched. Logins are still protected by the macOS account
// and, with the workspace lock on, by the master password. Cookies saved under
// the real Keychain key can't be read with the new one, so each service asks
// to sign in once after this change.
//
// Windows encrypts with DPAPI, which never asks, so nothing changes there.
// Pure (no Electron imports) so it is unit-tested (test/macKeychainPolicy.test.ts).

export function keychainSwitches(platform: NodeJS.Platform): string[] {
  return platform === "darwin" ? ["use-mock-keychain"] : [];
}
