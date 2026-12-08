// The download alert is its own always-on-top window, so it doesn't leave the
// screen with the main window. It follows the main window out of sight whenever
// that is minimized or hidden (close to tray, minimize to tray, the tray's
// "Hide window"), and comes back once the window is on screen again. Pure, so
// it takes the window as an event source rather than importing Electron.

export interface ToastHostWindow {
  on(event: "minimize" | "restore" | "hide" | "show", listener: () => void): unknown;
  isVisible(): boolean;
  isMinimized(): boolean;
}

export function toastsVisibleFor(state: { visible: boolean; minimized: boolean }): boolean {
  return state.visible && !state.minimized;
}

export function bindDownloadToastVisibility(
  win: ToastHostWindow,
  setVisible: (visible: boolean) => void,
) {
  // Read the window's state on every event: restoring a window minimized to
  // the tray fires "restore" before "show", and the alert must wait for "show".
  const sync = () =>
    setVisible(toastsVisibleFor({ visible: win.isVisible(), minimized: win.isMinimized() }));
  for (const event of ["minimize", "restore", "hide", "show"] as const) win.on(event, sync);
}
