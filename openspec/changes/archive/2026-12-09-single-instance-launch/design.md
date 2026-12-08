# Design

## Context

`electron/main.ts` wires every module at load and runs startup in `app.whenReady()`. There is no `requestSingleInstanceLock()`. Electron's lock is keyed on the `userData` folder, so a dev run and an installed build (different app names/folders) don't block each other, which is what we want.

## Goals / Non-Goals

**Goals:** a second launch exits before it touches the store, partitions, tray or automations, and the first copy surfaces its window.

**Non-Goals:** forwarding command-line arguments or URLs from the second launch (the app has no deep links or file associations).

## Decisions

- **Lock first, then wire.** `requestSingleInstanceLock()` is called right after `app.setName` (the name decides `userData`, which keys the lock). When it fails, `app.quit()` is called and the module wiring and `whenReady` startup are skipped: they live in functions that only run for the primary copy. `app.quit()` rather than `app.exit()` so Electron shuts down normally. Alternative: let wiring run and only skip `createWindow` - rejected, because the store, IPC and automation registration would still run in the second process.
- **What to do with the window is pure.** `secondInstanceAction(win)` returns `"create"` when there is no live window and `"show"` otherwise. Unlike the Dock click (`dockActivation`), a visible window is still shown and focused, since it may be behind other windows. `"show"` reuses `showMainWindow()` (restore, show, focus) from `tray.ts`.
- **Windows foreground.** Electron's second process calls `AllowSetForegroundWindow` for the primary before signalling it, so `focus()` in the `second-instance` handler can bring the window forward rather than only flashing the taskbar.
- **macOS.** Finder/Dock already reuse the running app; the lock covers `open -n` and launching the binary directly. `"create"` covers the closed-window case.

## Risks / Trade-offs

- [The app was already running before an update and the old copy has no lock] → the old copy just doesn't hold a lock; the new one takes it. No conflict beyond today's behaviour.
- [Workspace locked] → showing the window shows the lock screen; nothing behind it is revealed.
