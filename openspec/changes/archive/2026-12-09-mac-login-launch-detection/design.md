# Design

## Context

See proposal.md. `wasLaunchedAtLogin()` in `electron/ipc/cloud.ts` feeds `CloudDeviceInfo.wasLaunchedAtLogin`, which `shouldClaimOnStart` uses. On macOS it is `app.getLoginItemSettings().wasOpenedAtLogin`, which comes from the `keyAELaunchedAsLogInItem` Apple Event property; with SMAppService login items (macOS 13+) it can be missing. macOS login items can't carry arguments, so the Windows marker isn't available.

## Goals / Non-Goals

- Goal: a Mac started by its login item never takes the account, whether or not macOS reports it.
- Non-goal: changing Windows detection, or how the session is claimed once the decision is made.

## Decisions

- **Timing heuristic, macOS only.** Login launch = `wasOpenedAtLogin` OR (Launch at startup on AND the app started 0–5 minutes after the session began). With Launch at startup on, the login item starts the app at every login and the app is single-instance, so any start in that window is the login launch; a manual open later still claims.
- **Session start = later of boot time and the user's login.** Boot time is `Date.now() - os.uptime()`. The login time is the change time (ctime) of `/dev/console`, which `loginwindow` hands to the user at login; this covers logging out and back in without a restart. Either may be unavailable; the decision uses what there is, and with neither it falls back to the system flag alone.
- **Computed once**, on the first `cloud-get-device-info` (after `ready`, so macOS has delivered the launch event); the app start time comes from `process.uptime()`, so asking a little later doesn't skew it. Fast user switching hands `/dev/console` back and forth later on, which must not make an app that has been running for hours look freshly launched. A start before the session began never counts.
- **Pure decision in `electron/loginLaunch.ts`** (no Electron imports) so it's unit-tested; `cloud.ts` gathers the inputs.
- Alternatives rejected: a LaunchAgent plist with an argument (needs `type: 'agentService'` and a bundled plist, awkward for an unsigned app and changes how the login item is registered for existing users); treating every macOS launch with Launch at startup on as a login launch (a manual open hours later would never claim).

## Risks / Trade-offs

- [The user quits and reopens the app within five minutes of logging in] → it shows the remote lock screen; "Use Largs Hub here" takes the account. Errs toward not stealing the session.
- [A very slow login starts the app after five minutes] → it claims as before; five minutes is generous for login items.
- [`/dev/console` ctime semantics change in a future macOS] → falls back to boot time, which still covers the common case of starting the Mac.
