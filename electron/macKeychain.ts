import { app } from "electron";
import { keychainSwitches } from "./macKeychainPolicy";

// Imported first by main.ts: Chromium reads these switches when it starts the
// cookie store, so they must be set before the app is ready (see the policy).
for (const name of keychainSwitches(process.platform)) app.commandLine.appendSwitch(name);
