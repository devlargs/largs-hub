// Filling a saved passcode into a page, from the right-click menu or the menu
// under a login field. Pure, so it's tested without Electron. A passcode that
// can't be decrypted here (saved under another OS account, or before the key
// changed) types nothing and says why, in the same words Copy uses.

export const UNREADABLE_PASSCODE =
  "This passcode can't be read on this computer. Edit it and enter it again.";

export interface FillDeps {
  reveal: (id: string) => string | null;
  type: (text: string) => void;
  unreadable: (message: string) => void;
}

export function fillPasscode(id: string, deps: FillDeps): void {
  const secret = deps.reveal(id);
  if (secret === null) deps.unreadable(UNREADABLE_PASSCODE);
  else deps.type(secret);
}
