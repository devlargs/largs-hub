# Design

## Context

Both fill paths call `passcodeVault.reveal(id)` and pass the result to a local `fill` that silently ignores `null`. Copy (`electron/ipc/passcodes.ts`) turns the same `null` into an error string shown in Settings. The menus are native and run in main, with no React surface tied to them.

## Goals / Non-Goals

**Goals:** one shared fill path for both menus that reports an unreadable passcode; one copy of the message text.

**Non-Goals:** hiding unreadable passcodes from the menus (they stay, so picking one explains the problem); changing how passcodes are encrypted.

## Decisions

- **A pure helper decides, main shows the message.** `passcodeFill.ts` (no Electron imports) takes `reveal`, `type` and `unreadable` callbacks and calls exactly one of the last two, so it is unit-tested. Alternative: inline `if` in each menu — duplicated and untestable without Electron.
- **Native message box, not a renderer toast.** `dialog.showMessageBox` attached to the main window renders above service views on Windows and macOS without the UI-layer z-order dance, and needs no new IPC. Matches the "native menus" approach the fill menus already use.
- **Shared text.** The message moves to a constant in `electron/passcodes/` used by both Copy and fill.

## Risks / Trade-offs

- [A modal dialog is heavier than a toast] → It only appears after an explicit click on a passcode that can never work here, and tells the user how to fix it.
