// What a Dock click (macOS `activate`) should do with the main window. Pure, so
// it's unit-tested without Electron.
//
// A window hidden to the menu bar by Close/Minimize to tray still exists, so
// "no windows" alone isn't enough: it has to be shown again (issue #175).

export interface DockWindowState {
  isDestroyed(): boolean;
  isVisible(): boolean;
  isMinimized(): boolean;
}

export type DockActivation = "create" | "show" | "none";

export function dockActivation(win: DockWindowState | null): DockActivation {
  if (!win || win.isDestroyed()) return "create";
  if (!win.isVisible() || win.isMinimized()) return "show";
  return "none";
}
