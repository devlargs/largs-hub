# Design

## Context

`launchAtStartup` lives in electron-store and syncs with the account (`SYNCED_KEYS`; `cloudApply.ts` calls `applyLoginItem` when it changes). `applyLoginItem` writes the login item (Windows: with `--launched-at-login`), and `refreshLoginItem` re-registers it at every launch of an installed Windows build while the stored value is true. Nothing read `app.getLoginItemSettings()` for `openAtLogin`.

Electron 45 reports: Windows `openAtLogin` (a Run entry with this path and the given `args`) and `executableWillLaunchAtLogin` (any Run entry for this executable that isn't disabled in StartupApproved, i.e. Task Manager); macOS `openAtLogin` and, on macOS 13+, `status` (`enabled`, `requires-approval`, `not-registered`, `not-found`). `setLoginItemSettings` on Windows also writes StartupApproved as enabled by default.

## Goals / Non-Goals

**Goals:** the toggle shows the OS state; a change shows its real result; launch never undoes a removal.

**Non-Goals:** prompting the user to approve a macOS login item; changing what syncs.

## Decisions

- **Pure interpretation in `electron/loginItemState.ts`** (`isLoginItemOn`, `needsLoginItemRefresh`) taking the platform and the settings object, tested in `test/loginItemState.test.ts`. `electron/ipc/loginItem.ts` keeps the Electron calls (`readLoginItem`).
- **Windows "on"** = `executableWillLaunchAtLogin` when reported (any enabled entry for this executable, so an older entry without the argument still counts and a Task Manager-disabled one is off), else `openAtLogin`. **macOS "on"** = `status === "enabled"` when `status` is reported, else `openAtLogin`. Other platforms: `openAtLogin`.
- **Refresh** only when `executableWillLaunchAtLogin` is true and `openAtLogin` (with args) is false: an enabled entry without the argument. No longer gated on the stored value.
- **`get-settings`** returns the OS value for `launchAtStartup` and doesn't write it to the store. Writing it back on read would sync a per-computer fact (e.g. a Mac awaiting approval) to the other computers and turn their login items off behind the user's back.
- **`update-setting`** applies, reads back, and stores the read value. Only a user's change stores, so only a user's change syncs. The renderer reloads settings after saving this key to show the read-back value (no IPC signature change).

## Risks / Trade-offs

- macOS: if a just-registered login item reports `requires-approval`, the toggle shows off until the user approves it in System Settings; that's the truthful state.
- Running from source on Windows reads the entry for the bare Electron binary, as writing already did; unchanged.
