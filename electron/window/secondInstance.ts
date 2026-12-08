// What the running copy does with its window when Largs Hub is launched again
// (issue #191). Pure, so it's unit-tested without Electron.
//
// Unlike a Dock click (dockActivation.ts), a window already on screen is still
// shown and focused: it may be behind other windows, and the user just asked
// for the app.

export interface SecondInstanceWindow {
  isDestroyed(): boolean;
}

export type SecondInstanceAction = "create" | "show";

export function secondInstanceAction(win: SecondInstanceWindow | null): SecondInstanceAction {
  return !win || win.isDestroyed() ? "create" : "show";
}
