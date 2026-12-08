# Proposal

## Why

Settings → General → Launch at startup shows the value Largs Hub last saved, not whether the system will actually start the app at sign-in (issue #193). A login item removed or turned off in Windows settings, Task Manager or macOS Login Items still shows as on, a failed registration still shows as on, and on an installed Windows build every launch re-registers the entry the user removed.

## What Changes

- The toggle shows the login-item state the OS reports, read each time Settings loads: on Windows the app's Run entry with the launched-at-login argument, counted off when Task Manager has it disabled; on macOS the login item's status (only `enabled` counts as on, so one waiting for approval in System Settings shows off).
- Turning the toggle on or off changes the OS login item, then reads it back; the stored (and synced) value and the toggle take that result, so a registration that didn't take shows off.
- The Windows launch-time refresh no longer re-registers a removed or disabled entry: it only adds the launched-at-login argument to an enabled entry that lacks it.

## Capabilities

### New Capabilities

### Modified Capabilities

- `tray-and-startup`: "Launch at startup" now reflects and stores the real OS login-item state, and the Windows launch-time refresh only upgrades an entry that is still enabled.

## Impact

- `electron/ipc/loginItem.ts` (read the OS state, refresh only when needed), new pure `electron/loginItemState.ts` with `test/loginItemState.test.ts`.
- `electron/ipc/settings.ts` (`get-settings`, `update-setting` for `launchAtStartup`), `electron/main.ts` (refresh call).
- `src/components/settings/useAppSettings.ts` (reload after changing the setting).
- Both platforms; no IPC surface changes.
