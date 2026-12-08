import { dialog, type WebContents } from "electron";
import { fillPasscode, passcodeVault, typeInto } from "../passcodes";
import { getDeps } from "./state";

// Shared by the right-click "Fill passcode" menu and the login-field menu.
// The message is a native box on the main window, so it shows above the
// service view on Windows and macOS without the UI-layer z-order dance.
export function fillSavedPasscode(contents: WebContents, id: string): void {
  fillPasscode(id, {
    reveal: (passcodeId) => passcodeVault.reveal(passcodeId),
    type: (text) => {
      if (!contents.isDestroyed()) void typeInto(contents, text);
    },
    unreadable: (message) => {
      const options = { type: "warning" as const, title: "Fill passcode", message };
      const mainWindow = getDeps()?.getMainWindow();
      const shown =
        mainWindow && !mainWindow.isDestroyed()
          ? dialog.showMessageBox(mainWindow, options)
          : dialog.showMessageBox(options);
      shown.catch((error: unknown) => console.error("[passcodes] message failed:", error));
    },
  });
}
