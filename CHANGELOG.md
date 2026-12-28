# Changelog

## [Unreleased]

## [0.1.130] (2026-12-28)
- **No notifications while the workspace is locked.** Services kept showing desktop notifications behind the lock screen, only without a sound, so anyone at the computer could read who wrote and what. Now none appear while it's locked, whether by the master password or because your account is in use on another computer. Unread counts keep updating, and notifications come back as soon as you unlock; the ones that arrived while locked aren't shown later. Applies on Windows and macOS.
- **New versions no longer get held up by a missing Mac build machine.** Releases for both platforms could stall when GitHub had no Apple Silicon machine free to build the macOS app. Both Mac downloads (Apple Silicon and Intel) are now built on an Intel machine instead; the app itself is unchanged.

## [0.1.129] (2026-12-27)
- **Slack now shows an unread badge.** A new Slack message never put a count on the Slack icon, the taskbar button (Windows), the Dock icon (macOS) or the tray, because the app looked for the count in Slack's page title, which doesn't carry it. The app now reads the badges Slack shows in its own sidebar: direct messages, mentions in channels and thread replies. A channel that is only bold (new messages, none of them for you) still adds nothing. Applies on Windows and macOS.

## [0.1.127] (2026-12-23)
- **Slack is a preset again.** The add-a-service grid has a Slack tile, between Reddit and Todo, with its own icon, so adding Slack no longer means going through **Custom** and typing the address. Applies on Windows and macOS.

## [0.1.126] (2026-12-14)
- **The window no longer reopens off-screen after a monitor is disconnected.** Largs Hub reopened at the last place it was moved to without checking the screens connected now, so after unplugging a second monitor (or changing the screen layout or resolution) the window could open partly or completely off-screen, with no way to drag it back. At launch the window now checks that its title bar is reachable on a connected screen; if it isn't, it opens centred on the main screen, and maximized there if you'd left it maximized. A saved size larger than the screen, including one synced from a computer with a bigger screen, is reduced to fit. Applies on Windows and macOS.
- **The automation panel now remembers a long emoji.** The Emoji tab accepts an emoji of up to 100 characters, but the panel only remembered one up to 32, so a few family or skin-tone emojis were enough for it to reopen with ❤️ instead, here and on your other computers through sync. The panel now remembers every emoji a burst accepts. Applies on Windows and macOS.
- **A floating YouTube video keeps playing, and stays audible, when the workspace locks.** Locking the workspace while a video was in the floating player closed the player, as it should, but also muted YouTube along with every other service, so the video went on playing silently until you unlocked. The player still closes, but the video now keeps playing in the YouTube page and you keep hearing it until you pause it after unlocking (unless YouTube's **Sound** switch is off). Every other service stays silent while locked, and no notification makes a sound. Applies on Windows and macOS.
- **Saved passcodes are now offered for sign-in forms inside an embedded frame.** Clicking into a password or username box opened the menu of saved passcodes only when the box was part of the page itself. On sign-in pages whose form sits in an embedded frame (as many login widgets and single sign-on pages do), nothing opened and only right-click → **Fill passcode** worked. Those boxes now open the same menu right under the field, including frames from another website and frames inside frames, with the same rules as before. Applies on Windows and macOS.
- **The download alert no longer stays on screen when the window goes to the tray.** With **Close to tray** on, closing the window (or choosing **Hide window** from the tray menu) left the small "Downloaded" alert floating over other apps where the window used to be, and a download that finished while the window was in the tray popped a new alert over the desktop. The alert now hides whenever the window is hidden to the tray, as it already did on minimize, and comes back when you show the window again. Applies on Windows and macOS.
- **A missing download folder now asks for a new one instead of losing the download.** If the folder chosen in **Settings → Downloads** was deleted, renamed, or on a USB or network drive that is no longer connected, downloads were pointed into it, failed, and vanished with no message. Now the folder picker opens and says the download folder wasn't found; the folder you pick becomes your new download folder and the file is saved there. If you cancel, a save dialog asks where to save that file instead. Applies on Windows and macOS (including an ejected volume).
- **"Open file on finish" now opens files saved from the right-click menu.** With **Open file on finish** on, a file saved with **Save Image**, **Download File** or (on Reddit) **Download Video** was shown in its folder instead of opened, even a PNG, PDF or MP4, because only downloads clicked on the page counted as ones you started. Downloads from these menu items now count too, so a safe type opens when it finishes; programs, archives and other types are still shown in their folder. Applies on Windows and macOS.
- **Services synced from another computer now start signed in to Google.** A service added here starts signed in to the Google account you last signed in with on this computer, but one that arrived from another computer through your Largs Hub account started signed out, and only picked up the login after its page reached Google's sign-in page (with a reload), or never if the page just showed a signed-out state. A synced service now gets the same Google login as one added here before it first loads. Applies on Windows and macOS.

## [0.1.125] (2026-12-08)
- **The tray icon stays the Largs Hub icon when you have unread messages.** With **Close to tray** or **Minimize to tray** on, any unread message replaced the tray icon with a plain red circle and a number, so you couldn't tell which app it was. On Windows the icon now stays the app icon and gets a red dot in its corner (the count is in the tooltip, the tray menu and the taskbar button). On macOS the menu-bar icon is now a proper menu-bar icon that follows light and dark menu bars, sharp on Retina screens, with the unread count shown next to it. Applies on Windows and macOS.
- **Clicking the menu-bar icon on a Mac now brings the window back.** With **Close to tray** or **Minimize to tray** on, a left click on the Largs Hub icon in the macOS menu bar opened its menu instead of showing the window, because macOS opens a menu attached to the icon on any click. A click now restores and focuses the window, as it does on Windows, and the menu (Show/Hide window, your services, Quit) opens on a right-click or Ctrl-click, with the current unread counts. Windows is unchanged: click to show the window, right-click for the menu.
- **Launch at startup now shows whether the system will really open Largs Hub.** The toggle showed the last value Largs Hub saved, so a login item removed or turned off in Windows settings, Task Manager or macOS Login Items still showed on, and so did one that failed to register. It now reads the login item from Windows or macOS each time Settings opens, and after you change it, shows what the system ended up with. An installed Windows build also no longer puts back a startup entry you removed in Windows settings the next time you open it. Applies on Windows and macOS.
- **A Mac started at login no longer takes your account from the computer you're using.** With **Launch at startup** on and signed in to a Largs Hub account, a Mac on macOS 13 or later that started Largs Hub at login could count that as you opening it, take the account and lock your other computer with "… is using this account", because macOS doesn't always say an app was opened at login. The Mac now also treats a start within five minutes of logging in as the login launch, so it waits behind the lock screen until you pick **Use Largs Hub here** on it. Opening the app yourself later still takes the account. macOS only; Windows already told the two apart.
- **Launching Largs Hub again now brings back the open window.** Starting the app from the Start menu, a desktop shortcut or a login item while it was already running opened a second, separate copy with its own window and tray icon, sharing the same settings, logins and scheduled automations. Now only one copy runs: launching it again shows the existing window (restoring it if it was minimized or hidden to the tray) and the second launch closes. On macOS, where Finder and the Dock already reuse the running app, this also covers `open -n`, and opens a window if you had closed it. Applies on Windows and macOS.
- **Turning security controls off now removes the master password.** Switching **Add Security Controls** off asked for the password but kept it, so switching it back on brought the old password back without asking and there was no way to have none again. Turning it off now removes the password from this computer and, when you're signed in, from your account, so your other computers drop it too; turning it on again asks for a new one, like the first time. A password kept this way by an earlier version is removed when the app starts. Applies on Windows and macOS.

## [0.1.124] (2026-12-08)
- **The floating YouTube player now stays inside the app.** It used to be the system picture-in-picture window, which floated on top of every app on your desktop and could sit outside the Largs Hub window. It is now a small player in the bottom-right corner of the app, above whatever service or Home is on screen, that you can drag anywhere inside the service area but never out of it. It follows the window when you resize it, hides while a dialog such as Settings is open, and goes away with the window when you minimize it or switch to another app. Hover it for **Back to YouTube** and close, and click the video to pause or play. Applies on Windows and macOS.
- **Three questions parked as OpenSpec proposals.** Whether the "used on another computer" lock screen should offer the update check, what find and zoom should do on internal pages, and how spell-check should work (English (US) on Windows, the system languages on macOS) are saved under `openspec/changes/` to decide later. The specs now also record that Windows on Arm gets the same installer as other Windows computers and that every new service starts signed in to Google. Nothing changes in the app on Windows or macOS.
- **Corrected three descriptions.** Settings → Account now says uploaded icons sync with your account (only the window's position stays on each computer), the retired Note Taker page points to the **Home** button at the top of the sidebar instead of a "+" button that doesn't exist, and the README says a Google Messages sidebar icon is also marked when the phone isn't reachable. Applies on Windows and macOS.
- **Filling a passcode that can't be read now says so.** Picking a saved passcode this computer can't decrypt (one carried over from another computer or user account) from **Fill passcode** in a service's right-click menu, or from the menu under a login field, typed nothing and showed nothing. It now shows the same message Copy gives: "This passcode can't be read on this computer. Edit it and enter it again." Applies on Windows and macOS.
- **"Blur when inactive" now survives a page reload.** With the app window in the background, a blurred service whose page reloaded or moved to a new page (a page that refreshes itself, a sign-in redirect, the automatic retry of a page that failed to load) showed unblurred until you focused the window and left it again. The blur is now put back after every page load for as long as the window stays unfocused. Applies on Windows and macOS.

## [0.1.123] (2026-12-08)
- **Turning a service's Notifications off now drops its count from the taskbar, Dock and tray.** The switch hid the service's badge in the sidebar, but the count it last reported stayed in the taskbar overlay (Windows), the Dock badge (macOS) and the tray icon, tooltip and menu, and for a hibernated service it stayed there until you opened it again. It now leaves those totals straight away, the same way hiding a service does. Applies on Windows and macOS.
- **Closing the floating YouTube player lets YouTube rest again.** Closing the player with its X button paused the video, but the app kept treating YouTube as floating, so its hidden, paused page kept running at full speed and was never unloaded by **Hibernate inactive services** until you opened YouTube again or locked the workspace. Closing the player now ends the float: YouTube is slowed down in the background and hibernates when idle like any other service. Applies on Windows and macOS.

## [0.1.122] (2026-12-08)
- **Hibernation no longer hangs up a call.** With **Hibernate inactive services** on, a Messenger or Facebook service you'd switched away from could be unloaded while you were still talking in its call window, which closed the window and ended the call. A service with its call window open now counts as busy and stays loaded; once the call window closes it can be unloaded at the next check as usual. Applies on Windows and macOS.
- **Only Messenger itself gets Messenger automation.** Any service whose address merely contained "messenger", such as a custom service on `notmessenger.example.com`, was offered the Automation button and panel, and its tasks injected Messenger's scripts into that site. Automation is now offered only on `messenger.com` and its subdomains, the same way WhatsApp only matches `whatsapp.com`. Applies on Windows and macOS.

## [0.1.121] (2026-12-08)
- **The download alert now names the file as it was saved.** With a download folder set, a file that would overwrite one already there is saved as, for example, "report (1).pdf", but the alert still said "report.pdf". It now shows the saved name. Applies on Windows and macOS.
- **"Send now" no longer blames an unloaded service when the page couldn't run the send.** If you sent a Messenger or WhatsApp message from the automation panel while the conversation page was reloading or navigating, the panel said "Service is not loaded" even though the service was open. It now says "Could not run in the page", the same wording the running task list uses. Applies on Windows and macOS.
- **A scheduled message missed while the app was closed now says so.** When Largs Hub starts more than an hour after a Messenger or WhatsApp "Send at a time" message was due, it still doesn't send it, but the message no longer disappears without a word. It stays in that service's automation task list as "Missed while the app was closed — not sent" until you click Dismiss, even after another restart. A listed missed or unsent message doesn't count as running automation, so it doesn't keep the service from hibernating. Applies on Windows and macOS.

## [0.1.120] (2026-12-08)
- **A scheduled message that can't be sent at its time is no longer silently dropped.** A Messenger or WhatsApp "Send at a time" task used to disappear from the running list when its time came even if nothing was sent (no conversation open, no send button, or the service's page not loaded). It now stays in the list showing why, such as "Chat input not found — open a conversation" or "Waiting for the service to load" (the page is loaded in the background), and tries again every 15 seconds. If it still can't be sent an hour after its time, it stays listed as "Not sent" until you stop it. Applies on Windows and macOS.
- **A workspace too large to sync now always says so.** The size check before pushing to your account counted characters instead of bytes, so a workspace with a lot of non-ASCII text (automation messages in Chinese, Japanese or Thai, or emoji) could pass it, be refused by the server and show "Couldn't save your workspace to your account." on every change. It now measures the workspace the way the server does and shows "Your workspace is too large to sync." Applies on Windows and macOS.
- **Clicking the Dock icon brings back a window hidden to the menu bar.** With **Close to tray** or **Minimize to tray** on, closing or minimizing the window hid it to the menu bar, and clicking Largs Hub in the Dock afterwards did nothing; only the menu bar icon brought it back. A Dock click now shows and focuses the window, as other Mac apps do. macOS only: on Windows the notification area icon already restores it.
- **A refused password reset no longer says a link is on its way.** When Firebase turns down a **Forgot password** request for a reason other than the email having no account, such as too many attempts, Settings → Account now shows the error (for example "Too many attempts. Try again in a few minutes.") instead of telling you a reset link is coming. An email with no account still gets the same neutral message, so the form never reveals who has an account. Applies on Windows and macOS.

## [0.1.119] (2026-12-08)
- **A failed update check no longer says "Up to date".** When the check can't reach GitHub (no connection, a GitHub error or its rate limit), Settings → Updates and the lock screen now read "Unable to check for updates" instead of telling you you're current. A failed download or install (a lost connection, a checksum mismatch) now reads "Update failed to download or install" instead of blaming the check. Applies on Windows and macOS.
- **Changing the address of the service on screen reloads it there.** Saving a new URL for the service you're looking at used to leave the content area blank until you clicked the service again. It now reloads at the new address and stays on screen. Applies on Windows and macOS.
- **Locking the workspace closes an open link preview.** A **View Link** preview used to stay on screen, and usable, on top of the lock screen when the workspace locked (lock button, computer lock, the minimized timer, or the account being used on another computer). Locking now closes it, as it already closes the floating YouTube player. Applies on Windows and macOS.
- **A year in a page title is no longer an unread count.** Only a number in brackets at the start of a service's page title, like "(3) Inbox", counts as unread now. A YouTube video called "Song (2019)" used to give the service a 99+ badge and add 2019 to the taskbar (Windows), Dock (macOS) and tray totals. Gmail's own "Inbox (3)" title still works when its server count isn't available. Applies on Windows and macOS.
- **OpenSpec is set up for the project.** Contributors can now plan changes as spec updates with [OpenSpec](https://github.com/Fission-AI/OpenSpec) (`openspec/`), with the project's stack, commands and rules written into its config. Nothing changes in the app on Windows or macOS.
- **Baseline specs for what the app does today.** `openspec/specs/` now describes the app's current behaviour in 16 areas (services, sessions, badges, page tools, the floating player, hibernation, privacy, the workspace lock, passcodes, downloads, automation, accounts and sync, updates, the window, the tray and debug mode), so future changes can be planned against them. Nothing changes in the app on Windows or macOS.
- **Only the app can reorder services, flip their toggles or change message lists.** Reordering services, muting, enabling or disabling a service, turning its notifications on or off, and adding, editing or removing saved message lists now refuse any request that doesn't come from the app's own page, as adding, editing and removing services already did. Nothing changes in how the app works on Windows or macOS.

## [0.1.118] (2026-12-08)
- **One YouTube per workspace.** Once YouTube is added, its tile in the add-a-service grid is greyed out and reads **Already added**, and a custom service or an edit that points at youtube.com says YouTube is already in your workspace. YouTube Music isn't affected, and a workspace that already has two YouTube services keeps them. Applies on Windows and macOS.
- **YouTube keeps playing in a floating player.** Switch to another service while a YouTube video is playing and the video moves into a small player that stays on top of every window, so you can keep watching while you work in Gmail, Messenger or anything else. Drag it anywhere and resize it. Going back to YouTube puts the video back in the page, and so does the player's **back to tab** button, which also switches the app to YouTube. The close button pauses the video. Locking the workspace closes the player, and an idle YouTube service with a floating video is never unloaded. Applies on Windows and macOS.

## [0.1.117] (2026-12-08)
- **The privacy cover stays on in a small window.** Shrinking the window while a WhatsApp chat with photos or link previews was open could make the privacy cover disappear, because a chat photo looked big enough to be WhatsApp's full-screen photo viewer. It only came back once the window was made larger again. The cover now only steps aside for media that's actually open full screen. Applies on Windows and macOS.
- **Largs Hub has a website.** [devlargs.github.io/largs-hub](https://devlargs.github.io/largs-hub/) shows what the app does and offers the download for your computer: the Windows installer on Windows, the Apple Silicon or Intel DMG on macOS. It's built and published on its own, so website changes (and lint, format or design-log changes) never cause an app update. The app is unchanged on Windows and macOS.
- **Security updates for bundled libraries.** The WebSocket library the account sync connects through and a URL parser used for settings validation are updated to versions with known security problems fixed. Nothing changes in how the app looks or works on Windows and macOS.

## [0.1.116] (2026-12-01)
- **YouTube is one of the presets.** It sits in the add-a-service grid with its own icon, so adding it no longer means going through **Custom** and typing the address yourself. Its notification count shows on the sidebar badge, and it signs in with the Google account your other services use. Applies on Windows and macOS.

## [0.1.115] (2026-11-30)
- **The privacy cover steps aside for full-screen photos and videos.** Clicking a photo or video in WhatsApp opens it full size, and the privacy cover now lifts while it's open so you can see it, then comes back when you close it. A video put into full screen on any service does the same. Applies on Windows and macOS.

## [0.1.114] (2026-11-30)
- **Copy the link of the page you're on.** Right-click anywhere in a service → **Copy Page Link** copies the address of the open page, such as a Messenger chat, a Reddit post or a Gmail email, without needing a link to click on. Applies on Windows and macOS.

## [0.1.113] (2026-11-29)
- **Releases no longer get stuck behind a docs-only fix.** The Release workflow used to skip any push that only touched docs or CI files, so when a release failed and the fix was such a commit, the code changes before it never shipped. It now runs on every push to `main` and releases whenever anything outside docs and CI changed since the last release. This is the GitHub repository only; the app is unchanged on Windows and macOS.
- **Release builds pass the format check again.** The README's feature table is re-aligned to Prettier's style, which had stopped the Release workflow on `main`. The app is unchanged on Windows and macOS.
- **Signing out asks first.** **Sign out** in **Settings → Account** now opens a confirmation before signing you out, so a stray click no longer stops sync. Applies on Windows and macOS.
- **Failing CI opens an issue on its own.** When CI, Release or Electron support fails on `main`, a `ci-failure` issue opens with the failed jobs and the end of their logs. Further failures comment on it, and the next passing run closes it. This is the GitHub repository only; the app is unchanged on Windows and macOS.
- **macOS no longer asks for your login password after an update.** The "Largs Hub wants to use your confidential information stored in Largs Hub Safe Storage" prompt came from the services' saved logins (their cookies), which Chromium encrypted with a Keychain key that macOS asks about every time the unsigned app changes. The app no longer uses the Keychain at all. Because of this, each service asks you to sign in once more after this update. Windows never asked and is unchanged.

## [0.1.111] (2026-11-29)
- **Custom service icons sync between computers.** An icon you uploaded for a service now travels with your account, so it shows the same on every computer instead of falling back to the built-in icon (or the service's initial) where the image wasn't uploaded. A computer that already has custom icons sends them up after its next sync. Applies on Windows and macOS.

## [0.1.110] (2026-11-29)
- **"Sign in with Google" reuses the Google account you're already signed in to.** When a service you added before (Reddit, say) opens Google's sign-in and isn't signed in to Google yet, it now takes the Google login from your other services (Gmail, for example), so Google shows your account instead of asking for your email and password again. A service already signed in to its own Google account keeps it. Applies on Windows and macOS.
- **Passcodes are offered in every service on the same website.** A passcode saved for one service is now also offered in any other service that opens the same site, so a renamed service (Messenger called "Gitlab" to hide it) or a second Messenger shows all of its passcodes when you click into the sign-in fields, and in the right-click **Fill passcode** menu. **Offer it in** shows each service's website next to its name so you can tell them apart. Applies on Windows and macOS.
- **Saved passcodes no longer ask for your computer's password.** On macOS, passcodes were kept through the Keychain, which made macOS ask for your login password after every update; they're now encrypted with a key the app keeps itself, and the ones saved before move over the first time each is used. Windows never asked and is unchanged. Your master password still guards them, and the **Saved passcodes** list in **Settings → Passcodes** now starts folded and opens with a click.

## [0.1.109] (2026-11-29)
- **Choose the privacy cover's pattern.** **Settings → Privacy → Cover pattern** picks the faint pattern the privacy covers carry: diagonal stripes (the default), crosshatch, horizontal lines, grid, dots, or **No pattern** for a plain cover. A swatch shows the one you picked, and it syncs with your account. Applies on Windows and macOS.

## [0.1.107] (2026-11-29)
- **A master password can be as short as 4 characters.** The workspace lock used to ask for at least 6, so a 4-digit PIN was refused. Repeated wrong guesses at the lock screen still make you wait. Applies on Windows and macOS.
- **The workspace lock survives the update.** Signed in to an account, the first launch after updating to v0.1.105 or later could open unlocked, with the lock switched off and the master password gone, because the account's copy of the workspace was saved by an older version that didn't sync the lock yet. Settings missing from the account's copy now keep this computer's own values instead of falling back to the defaults. If the lock was already switched off this way, turn it back on and set a password again in **Settings → Security**. Applies on Windows and macOS.

## [0.1.106] (2026-11-27)
- **The privacy cover has a pattern.** The panels that privacy mode draws over a service now carry a faint diagonal stripe, so a covered part of the page reads as a privacy screen rather than a blank or broken page. Applies on Windows and macOS.

## [0.1.105] (2026-11-27)
- **Saved passcodes live in your account, end to end encrypted.** Signed in, your passcodes are kept in your account instead of on the computer, and follow you to every computer you sign in on. They're encrypted with a key that only your account password unlocks, so the sync server can't read them, not even their names. Passcodes saved before signing in move into your account and off the computer. A computer that was already signed in asks for your account password once in **Settings → Passcodes**. Signing out removes them from that computer. Applies on Windows and macOS.
- **All your settings sync with your account.** Signed in, the workspace lock (on or off, and the master password), Launch at startup, debug mode, the window's size, the download folder and scheduled automations now sync too. The download folder syncs as a folder in your home folder, so it means the same on Windows and macOS, and is created if it's missing; one on another drive stays on its own computer. Only the computer using the account runs scheduled automations, so a message is never sent from two computers: they pause when another computer takes the account and pick up when you take it back. Applies on Windows and macOS.
- **Saved passcodes are offered when you click into a login field.** Click the password box (or the email/username box) on a service's sign-in page and a menu opens under it listing the passcodes saved for that service; pick one to fill it in, or press Esc to type your own. Each field offers once per page, and passcodes saved for every service stay in the right-click menu. Applies on Windows and macOS.

## [0.1.104] (2026-11-26)
- **A download no longer repeats when you come back to a service.** After downloading a file in Messenger (or any service), switching to another service and back downloaded the same file again, leaving copies like `video (1).mp4`, `video (2).mp4`. The app mistook the download link for a page that got stuck loading and reloaded it. Applies on Windows and macOS.

## [0.1.103] (2026-11-26)
- **Home screen fits every window size.** On shorter windows (most laptops) the feature icons under **Add Service** were cut off at the bottom. The Home screen now tightens its spacing on medium-height windows and scrolls when there still isn't room, so nothing is clipped. Applies on Windows and macOS.
- **Living background on the Home screen.** The background particles now drift, twinkle and link up with faint lines, and scatter away from your mouse pointer. With reduced motion turned on (Windows animation effects, macOS Reduce motion) they stay still. Applies on Windows and macOS.

## [0.1.102] (2026-11-26)
- **Accounts and sign-in (optional).** **Settings → Account** lets you create an account with an email and password, sign in, get a password reset email, and sign out. Without an account Largs Hub works exactly as before. Applies on Windows and macOS.
- **Your workspace syncs between computers.** Signed in, your services and the settings that mean the same on any computer are saved to your account, and signing in on another Windows or Mac computer brings them back. Changes sync a couple of seconds after you make them, and offline changes sync once you're back online. Web app logins don't sync, so you sign in to each service again on a new computer; passcodes, the master password, the download folder, Launch at startup, window size, custom icon images and scheduled automations stay on each computer. Applies on Windows and macOS.
- **One computer at a time.** When your account is in use on another computer, this one locks and shows which computer has it, with **Use Largs Hub here** to take it back (which locks the other one) and **Sign out on this device**. It works whether or not the workspace lock is on; with it on, the master password screen comes next. A launch at sign-in doesn't take the account from the computer you're using (on macOS this relies on the system reporting it). Applies on Windows and macOS.

## [0.1.100] (2026-11-24)
- **Full automation for WhatsApp.** The automation panel (⚡) on a WhatsApp service now has every tab Messenger has, not just the call cycle: **Send now**, **Schedule**, **Interval**, **Emoji** and **Random list** type into the open WhatsApp chat and send, at the times and random delays you set. The Recent emoji pane, saved message lists, auto-stop and per-account settings work the same way. Applies on Windows and macOS.

## [0.1.98] (2026-11-20)
- **Ctrl+number switches services on macOS too.** `Ctrl`+`1` (Home) and `Ctrl`+`2`–`9` now work on macOS alongside `Cmd`+`1`–`9`, whether the interface or a web app has focus, and holding `Ctrl` shows the sidebar numbers just like holding `Cmd`. Windows is unchanged.
- **Longer hibernation times.** **Settings → General → Hibernate inactive services** now also offers 2, 4, 8 and 24 hours, so services you check now and then can stay loaded much longer before they're unloaded. Applies on Windows and macOS.
- **No more "Get the Reddit App" sheet.** About half a minute into browsing, Reddit put up a "Get the best of Reddit in the app" sheet with no way to close it, which locked the page until you reloaded. A Reddit service now removes that sheet as soon as it appears and lets the page scroll again. Applies on Windows and macOS.
- **Behind the scenes: download diagnostics.** When Largs Hub is started from a terminal, it now prints a line for each download and each popup a service opens, saying where it came from. This is to track down Messenger videos downloading as soon as you open them, and will be removed once that's fixed. Link query values are left out of these lines. Applies on Windows and macOS.

## [0.1.97] (2026-11-10)
- **Behind the scenes: development moves to Node.js 24.22.2.** `.nvmrc` now matches the version `package.json` requires, so CI and release builds install with it again. The app itself is unchanged on Windows and macOS.
- **Save passcodes.** **Settings → Passcodes** keeps PINs, passwords and other codes, each with a name, an optional username and the service it's for (or all services). Right-click a text field in a service and choose **Fill passcode** to type one in, or its username; it's typed key by key, so a PIN split across separate boxes fills too. **Copy** puts a passcode on the clipboard and clears it after 30 seconds. Passcodes are encrypted by your operating system (Windows data protection, the macOS Keychain), can only be read on this computer under your account, and are never shown again once saved: editing one leaves the passcode as it is unless you type a new one. Removing a service keeps its passcodes and offers them in every service. Applies on Windows and macOS.
- **Blur when inactive turns off straight away.** A service could stay blurred after you turned **Blur when inactive** off, for example after the app reopened from an update, until you reloaded it. Turning it off now clears the blur at once, and a service left blurred from an earlier switch is cleared when you open it. Applies on Windows and macOS.
- **Download Reddit videos.** In a Reddit service, right-click a video and choose **Download Video** to save it as an MP4 with sound, at the best quality Reddit offers. It goes through your usual download settings (folder, toast, open when done). If Reddit doesn't offer a file for that video, the item shows as **Download Video (not available)**. Applies on Windows and macOS.

## [0.1.96] (2026-11-04)
- **Phone status for Google Messages.** When a phone is paired, the titlebar shows what Google Messages says about it while the service is open: connected, on Wi-Fi or on mobile data, battery low, or not reachable. A low battery or an unreachable phone also puts a small mark on the service's sidebar icon, so you know to charge it. It's read from the banners Google Messages shows, so there's no exact battery percentage or signal strength (the page doesn't get them from the phone), and it only understands the English page for now. Applies on Windows and macOS.

## [0.1.95] (2026-11-04)
- **Google Messages preset.** The Add service grid has a **Google Messages** tile that opens [messages.google.com/web](https://messages.google.com/web), so you can text from your Android phone inside Largs Hub. Pair it with the QR code or your Google account as usual. Applies on Windows and macOS.
- **Option to stop the workspace locking by itself.** **Settings → Security** has a new **Don't lock automatically** switch. Turn it on and the workspace no longer locks after the window has been left minimized or when you lock your computer, and **Lock after** is greyed out. It still asks for the master password when the app starts and when you press the lock button. Applies on Windows and macOS.
- **Automation keeps running while the workspace is locked.** Messenger and WhatsApp tasks carry on behind the lock screen at full speed, and a task whose service isn't loaded (for example after a launch with **Wake services automatically** off) now loads it in the background instead of waiting for you to open it. A Messenger call cycle's popup stays hidden while locked, so it can't be opened from the taskbar or Dock, and a call answered while locked comes to the front once you unlock. Applies on Windows and macOS.

## [0.1.94] (2026-10-31)
- **Call cycle for WhatsApp.** The automation button (⚡) in the titlebar now shows on WhatsApp services too, with a **Call cycle** that works like Messenger's: it places a voice call in the open chat at a random delay, hangs up if no one answers within the ring time and tries again, and stops once the call is answered or the chat shows a reply, blue ticks or a typing indicator. The call rings inside the WhatsApp page with its sound muted until someone picks up. WhatsApp gets the call cycle only; the message and emoji tasks stay Messenger-only. Applies on Windows and macOS.

## [0.1.93] (2026-10-30)
- **Report an issue and Settings → GitHub are gone.** The Changelog page no longer has a **Report an issue** button, and the **GitHub** section with its token field is gone from Settings. A GitHub token you had saved is deleted from the app's settings the next time it starts. Report problems on the [largs-hub issues page](https://github.com/devlargs/largs-hub/issues) instead. Applies on Windows and macOS.

## [0.1.92] (2026-10-30)
- **Unread count on the Dock icon (macOS).** The Largs Hub icon in the Dock now shows a red badge with your total unread count across services, the same number the Windows taskbar shows, and it clears when everything is read. Hidden services and services with Notifications off don't count. macOS only; Windows is unchanged.
- **Services load on launch.** A service could stay blank after the app opened until you pressed Reload. A page that fails to load, for example because the network wasn't up yet when Largs Hub started, is now retried on its own, and again when you open the service; a page stuck loading is reloaded when you open it. Services woken at launch also load at their real size instead of 0×0. Applies on Windows and macOS.

## [0.1.91] (2026-10-29)
- **Debug mode for inspecting pages.** Turn on **Settings → Developer → Debug mode** to open DevTools whenever you need them: press F12 or Ctrl+Shift+I (Cmd+Option+I on macOS) for whatever has focus, a service or Largs Hub itself, or right-click a service and choose **Inspect Element**. DevTools close when the workspace locks, can't be opened until you unlock, and close when you turn debug mode off. Applies on Windows and macOS.
- **No notification sounds while the workspace is locked.** Behind the lock screen every service is silent: no notification sounds and no page audio such as message chimes or a ringing call, whatever each service's **Sound** switch says. Sound comes back as it was when you unlock. A call already open in its own window keeps its audio. Applies on Windows and macOS.

## [0.1.89] (2026-10-28)
- **Hidden services moved to Settings → Privacy.** The eye button above the lock is gone, so nothing in the sidebar gives hidden services away. They're now listed in a **Hidden services** table under Settings → Privacy, each with an **Unhide** button. Hiding the service that's on screen takes you Home. Applies on Windows and macOS.

## [0.1.88] (2026-10-28)
- **Hide a service without disabling it.** Right-click a service and choose **Hide service** to take it out of the sidebar. It keeps running in the background, but its unread count no longer shows in the sidebar, tray or taskbar / Dock, and Ctrl+2-9 (Cmd on macOS) skip it. Hidden services are listed under the new **Hidden services** button above the lock, where you can open or unhide each one. Applies on Windows and macOS.

## [0.1.87] (2026-10-25)
- **Discord, Slack, Telegram and Twitter / X are no longer presets.** The add-a-service grid is shorter; you can still add any of them through **Custom** by typing the address, and services you already added keep working with their icons.
- **Letterboxd is one of the presets.** It sits in the add-a-service grid between Google Chat and LinkedIn, with its own icon, so adding it no longer means going through **Custom** and typing the address yourself.

## [0.1.86] (2026-10-21)
- **Cmd+1-9 switches services on macOS.** On a Mac, Cmd+1 now opens Home and Cmd+2 to Cmd+9 open the first eight services, the way tabs switch in other Mac apps; hold Cmd to see the numbers on the sidebar. Ctrl+F and the Ctrl zoom keys stay as they were. Windows keeps Ctrl+1-9.

## [0.1.85] (2026-10-19)
- **WhatsApp's badge leaves out archived chats.** The unread count for a WhatsApp service no longer adds the number shown on the "Archived" entry in the chat list, so chats you've archived don't keep the badge lit. Applies on Windows and macOS.

## [0.1.84] (2026-10-13)
- **"Sign in with Google" finishes after 2-Step Verification.** Signing in to Google from inside Reddit's (or another site's) sign-in window could stop on the 2-Step Verification page after you entered a correct code: the page dimmed and the window never went back to the site. Once you're signed in, Google also saves the login on its domain for your country (`accounts.google.com.ph` in the Philippines, for example), and Largs Hub refused that step as a page outside the service. Google's sign-in address on each of its country domains is now allowed, in the sign-in window and in services such as Gmail and Google Chat. Applies on Windows and macOS.

## [0.1.83] (2026-10-09)
- **"Update now" can't be pressed twice.** Starting an update on the lock screen, then unlocking and opening Settings, could offer "Update now" again, and a second download ran alongside the first, so the progress bar jumped back and forth. Settings and the lock screen now ask the app whether a download is already running and show its progress instead, even if the window was closed and reopened in the meantime. Applies on Windows and macOS.

## [0.1.82] (2026-10-08)
- **Lock the workspace from the sidebar.** The light/dark button at the bottom of the sidebar is now a lock button: click it to lock Largs Hub straight away, behind your master password. It only shows while "Add Security Controls" is on and a password is set. Applies on Windows and macOS.
- **The light theme is gone.** Largs Hub is dark only now. If you had switched to light, it opens in dark after this update.

## [0.1.81] (2026-10-08)
- **An update keeps downloading when you leave Settings.** After pressing Update Now, switching to a service or another page reset the update row to "Check for updates", even though the download was still running. Pressing it again started a second download, leaving an extra copy of the update in your temp folder. The row now keeps showing the download's progress wherever you go, on the lock screen too, and the app never downloads the same update twice at once. Applies on Windows and macOS.

## [0.1.80] (2026-10-08)
- **Check for updates from the lock screen.** With a master password on, the lock screen now has a "Check for updates" button at the bottom, so you can see your version and install a new one without unlocking first. The app closes to install and reopens locked, as usual. Applies on Windows and macOS.

## [0.1.79] (2026-10-07)
- **Pressing Ctrl no longer jumps to Home.** Since Ctrl+1 became Home in 0.1.78, pressing Ctrl on its own, or any other Ctrl shortcut such as Ctrl+C, while a service had the keyboard went to the Home screen. Only Ctrl+1 goes Home now, on Windows and macOS.

## [0.1.78] (2026-10-07)
- **The close button's X stays visible on hover.** Hovering the window's close button turned it red but left the X in its dim grey, so it all but disappeared. The X now turns white on the red. Windows only; macOS uses its own traffic lights.
- **Ctrl+1 goes Home.** Ctrl+1 now opens the Home screen, the top button in the sidebar, and the services move up one: Ctrl+2 is the first service, Ctrl+3 the second, up to Ctrl+9 for the eighth. Hold Ctrl and the numbers on the sidebar show the new order, Home included. It works whether the keyboard is in a service or anywhere else in the app, on Windows and macOS.

## [0.1.77] (2026-10-05)
- **The lock screen has window controls.** While the workspace was locked, the lock screen covered the title bar, so on Windows there was no way to minimize, maximize or close the window, and on either platform the window couldn't be dragged. The lock screen now has its own title bar: drag it to move the window, and use the minimize, maximize and close buttons on Windows or the traffic lights on macOS. The workspace stays locked.
- **New services start signed in to Google.** Each service keeps its own login, so after signing in to Google in Gmail you had to sign in again in every service you added next. A newly added service now starts with the Google account you last signed in with in any service, so Google Chat, YouTube, or Reddit's "Sign in with Google" are ready to go. Services you already have keep their own accounts, so different services can still use different Google accounts, and you can switch or sign out inside the new one as usual. Applies on Windows and macOS.
- **"Sign in with Google" works on Reddit and other sites.** Clicking Reddit's "Sign in as …" or picking a Google account left the service on a blank page. Google's sign-in opens in a popup and hands the result back to the page that opened it, but Largs Hub loaded that popup in place of the service, where it had nothing to hand back to. Google's sign-in now opens in its own small window above Largs Hub, signed in to the same service, and closes itself once you choose an account. Applies on Windows and macOS.

## [0.1.76] (2026-09-26)
- **Behind the scenes: the development build shows the Largs Hub icon.** Running from source (`npm run dev`) used to show Electron's atom on the taskbar button (Windows) and in the Dock (macOS). It now shows the app's own icon, like the installed app.
- **Behind the scenes: built with TypeScript 6.** TypeScript 6 deprecates the `baseUrl` setting the build relied on for its `@/` and `@shared/` import shortcuts, and refused to build while it was there. The shortcuts now work without it. The app is unchanged on Windows and macOS.

## [0.1.74] (2026-09-25)
- **The taskbar shows the Largs Hub icon again (Windows).** The installed app could show Electron's default atom icon on its taskbar button. The development build (`npm run dev`) registered with Windows under the same app ID as the installed app, and Windows then remembered the development build's atom icon for both. The development build now uses its own ID, so this can't happen again. If the atom still shows after updating, Windows is holding on to the old icon: run `ie4uinit.exe -show` or sign out and back in. macOS is unaffected; the Dock icon comes from the app bundle.
- **Behind the scenes: settings storage library updated.** electron-store, which saves your services and settings, moves from version 8 to 11. It keeps using the same settings file, so nothing you've set up changes. Version 11 is published as a modern JavaScript module, so the main process's TypeScript setup moved to `module: "node20"` to read it; the compiled app is otherwise identical. Applies on Windows and macOS.
- **Behind the scenes: TypeScript 7 is on hold.** The linter's TypeScript support (typescript-eslint) doesn't work with TypeScript 7 yet, so Dependabot no longer offers it until it does. The app is unchanged on Windows and macOS.
- **Behind the scenes: built with Vite 8.** The tool that bundles the app's interface moves from Vite 6 to Vite 8, which uses the new Rolldown bundler, together with version 6 of its React plugin (the two have to move together, since the plugin needs Vite 8). Nothing should look or behave differently on Windows or macOS.

## [0.1.71] (2026-09-25)
- **Signing in to Google works again.** Google Chat, Gmail and the other Google services could stop at "Couldn't sign you in — this browser or app may not be secure". Largs Hub already presented itself as Chrome, but Google's sign-in page also checks for parts of Chrome that only the real Chrome browser has, and refused when they were missing. On Google's sign-in page, services now present themselves as Firefox, which Google doesn't check that way, and switch back to Chrome once you're signed in. Applies on Windows and macOS.
- **Behind the scenes: no more false "Cannot find namespace 'NodeJS'" errors in the editor.** VS Code checked the main-process and test files against the renderer's TypeScript settings, which have no Node.js types, so files like `autoOpenPolicy.ts` showed errors that the real build never reported. Small `tsconfig.json` files in `electron/` and `test/` now point the editor at the right settings. The app is unchanged on Windows and macOS.
- **Updates are harder to tamper with before they install.** A downloaded update was saved under the same name in the temp folder every time (`largs-hub-update.exe` on Windows, `largs-hub-update.dmg` on macOS), so another program on your computer knew where it would be and could try to swap it for its own file between the checksum check and the install. Each update now goes into a new private folder under a random name, and the file is checked against GitHub's checksum again right before it runs; if it changed, the update is refused. Leftover update files are cleared out on the next launch as before. Behind the scenes, the window buttons, the GitHub status check, "open in browser" and the automation split now also only answer the app's own page, like the settings already do. Applies on Windows and macOS.
- **Services run on an up-to-date, patched Chromium.** Largs Hub moves from Electron 35, which stopped getting security fixes in September 2025, to Electron 44 (Chromium 152). Every service page (Gmail, Messenger, WhatsApp, Slack and the rest) runs on that engine while you're signed in, so a year of Chromium and V8 security fixes now applies to them, and sites that check the browser version see a current Chrome. **macOS 13 (Ventura) or later is now required**; Macs on macOS 12 or older should stay on 0.1.70. Windows still needs 64-bit Windows 10 or later. Behind the scenes, a weekly check fails when the app's Electron version is about to stop getting security fixes, so it doesn't fall behind again.
- **Web pages can no longer launch other apps on your computer.** A page inside a service, a link preview or a Messenger call window could ask to open any kind of link, and Largs Hub passed it straight to the system. On Windows some link types start programs or open files from another machine (`ms-msdt:`, `search-ms:`, `ms-officecmd:`, `file:` and network-share paths), which attackers have used to run code. Only web links now open in your browser, and a service's email and phone links (`mailto:`, `tel:`) still open your mail app or dialer. Every other kind of link is ignored. Applies on Windows and macOS.
- **Behind the scenes: a release only ships once the checks pass.** Every code change on `main` is built and offered to every user as an update, but the release run didn't typecheck, lint or test first, so a commit that failed those checks could still become an update. It now runs the same checks as CI and stops before building if any fail. A new push also no longer cancels a release that's already running (which could leave a version number with no release behind it); it waits and releases afterwards. Nothing changes in the app on Windows or macOS.
- **"Open file on finish" no longer runs programs a page downloads.** With the setting on, any page in a service, or a file someone sent you in Messenger, Discord or Telegram, could download a program or script (`.exe`, `.bat`, `.ps1`, `.msi`, `.lnk` on Windows; `.command`, `.pkg` on macOS) and have it opened straight away, with no prompt. Now only documents (PDF, Word, Excel, PowerPoint, text, CSV), images, audio and video open automatically, and only when you clicked to download them. Anything else, including archives and macro-enabled Office files, is shown in File Explorer (Windows) or Finder (macOS) instead, so you decide whether to open it. Applies on Windows and macOS.
- **Open a download's folder from the download alert.** The alert in the corner of the window now has an **Open file location** link (**Show in Finder** on macOS) next to the file's name. Click it to see the file selected in File Explorer or Finder; the alert closes. When several downloads share one alert, it shows the latest file.
- **Updates are only installed once they're verified.** Largs Hub checks each update against the checksum GitHub publishes for it. When GitHub gave no checksum, the update was downloaded and installed anyway, silently, with nothing to check it against (the builds aren't code-signed either), and a download cut off partway could be installed too. Now an update with no checksum isn't installed: Settings shows it with a **Download** button that opens its GitHub page, so you can get it by hand. Downloads also give up after 30 seconds without data, follow every kind of redirect GitHub uses, and are rejected if the connection drops or the file comes in short. Applies on Windows and macOS.
- **A service can no longer be bounced onto another website.** Links to other sites don't open inside a service, but a link on the service's own domain that forwarded somewhere else (Google's `google.com/url?q=…` and Facebook's `l.facebook.com` links do exactly that) still landed the service on that site, signed in with the service's cookies. Those forwards are now stopped, and so are links to local files and other non-web addresses; the service just stays where it was, and **View Link** still opens the link in a preview. The service's own sign-in hops (Google, Microsoft and the other sign-in providers) still go through, and so does wherever the service's own address forwards to when it first loads. A company sign-in page on another domain reached by a redirect from inside the service (some Slack or Google Workspace single sign-on setups) is now stopped too. Applies on Windows and macOS.
- **Link previews are kept apart from your signed-in services.** A page opened with **View Link** ran inside the service it came from, sharing that service's cookies, stored data and permissions, so the previewed site could leave data or background scripts behind in your signed-in session. Previews now open in a separate, private session that's kept in memory only and wiped as soon as you close the preview. They get no camera, microphone, notification or clipboard access. A side effect: a link to a site you're signed in to through a service now shows that site signed out. Applies on Windows and macOS.
- **Behind the scenes: development is pinned to Node.js 24.21.0.** A new `.nvmrc` names the version (`nvm use` or `fnm use` switch to it), `package.json` requires it, and `.npmrc` makes `npm install` refuse to run on any other version instead of just warning. CI and release builds now use the same version, up from Node 22. The app itself is unchanged on Windows and macOS.
- **Behind the scenes: vulnerable dependencies updated.** `npm audit` reported 26 known vulnerabilities in the libraries Largs Hub is built with, most of them in the tools that build the Windows installer and the macOS DMGs (`tar`, `@xmldom/xmldom`, `postcss`, `tmp` and others). They are all fixed, partly by moving the installer builder, electron-builder, from 25 to 26. The checks that run on every change now fail if a library that ships inside the app has a high or critical vulnerability, and Dependabot opens a weekly pull request for outdated or vulnerable libraries. Nothing should look or behave differently on Windows or macOS.

## [0.1.70] (2026-09-23)
- **Report an issue from the Changelog page.** A new **Report an issue** button opens a form that files a GitHub issue on largs-hub, assigned to devlargs. Write the description in markdown, and paste a screenshot straight in with Ctrl+V (Windows) or Cmd+V (macOS): it uploads and turns into an image link, the way it does on GitHub. That covers screenshots, images copied from a web page, and image files copied in File Explorer or Finder. A copy that also carries text, like a spreadsheet range, pastes as text. Filing issues needs a GitHub token, which you paste once in the new **Settings → GitHub** section; the ⓘ there says which permissions it needs. The token is checked with GitHub before it's saved, stored encrypted by the system (Windows DPAPI, the macOS Keychain) and never leaves the app's main process.
- **Copy a link from the right-click menu.** Right-clicking a link in a service now offers **Copy Link**, just below **View Link**, so you can paste a link somewhere else without opening it first. It works on any link, including email addresses. Applies on Windows and macOS.

## [0.1.69] (2026-09-23)
- **The Messenger automation panel remembers your settings.** It used to open on its defaults every time. Now it opens as you left it for that account: the tab you were on, the min and max seconds, the emoji and max repeat, the send time, the ring wait, the chosen list and the auto-stop minutes. Each Messenger account keeps its own. The message text isn't kept, since it's cleared after each send anyway. A list you've since deleted is simply left unselected. Removing a service forgets its settings. Applies on Windows and macOS.
- **Unread counts drop once you've read the message.** A sidebar badge could keep its number after you'd read everything. Two things caused it. The count from the page's title and the count read from the page itself could disagree, and when they did, the lower count was thrown away and never checked again. Now both come from one reading, taken as soon as the title changes and again a moment later, so a read message clears within a couple of seconds. And in Messenger, a message that was just a number, or a reaction count, in the open conversation could be read as the unread count. Only the Chats badge itself is read now. Applies on Windows and macOS.
- **A disabled service no longer shows an unread count.** Disabling a service used to leave its last count on its sidebar icon, although nothing was counting any more. The badge now goes as soon as the service is disabled, and stays gone until you enable it again. It isn't included in the taskbar badge (Windows), the Dock badge (macOS) or the tray menu either.
- **A tidier Settings page.** The explanation under every setting is gone. Each setting has an ⓘ beside its name instead; click it for a popup saying what the setting does, and click anywhere else or press Escape to close it. The download folder and the update status stay on screen, since they're worth reading at a glance. The explanations now match your system: "your Mac", the menu bar, the Dock and Finder on macOS; Windows, the notification area, the taskbar and File Explorer on Windows. They used to say Windows everywhere.
- **Microphone and Camera are now separate switches, in a new Permissions section.** Right-click a service: **Notifications**, **Sound**, **Microphone** and **Camera** now sit together under their own **Permissions** heading, apart from **Blur when inactive** and **Privacy mode**. The single **Camera & microphone** switch is split in two, so a service can have your microphone without your camera, or the other way round. A page asking for a device that's switched off is refused that device. If you had changed **Camera & microphone** for a service, both new switches start where it was. Applies on Windows and macOS.

## [0.1.68] (2026-09-23)
- **Services show up again.** In 0.1.67 every service (Messenger, WhatsApp, Todo and the rest) could stay blank, and so could link previews and Messenger call windows. Before loading a page, the app first tells it to look like Chrome, and it waited for that step to finish. When the step never finished, the page never loaded. Now it waits at most a second, then loads the page regardless. Applies on Windows and macOS.
- **Behind the scenes: build warnings cleared.** The GitHub Actions workflows use the Node 24 releases of their actions, and the Linux jobs run on a fixed Ubuntu 24.04 image instead of whatever `ubuntu-latest` points at, so CI and release runs no longer warn about deprecated Node 20 actions or the coming Ubuntu 26 switch. The app itself is unchanged.

## [0.1.67] (2026-09-23)
- **The workspace lock is harder to get around.** Turning off **Add Security Controls** now asks for your master password. While the workspace is locked, nothing but the password gets you back in: the lock can't be switched off and its settings can't be changed from behind the lock screen. After 5 wrong passwords the lock screen makes you wait 30 seconds, and each further wrong guess doubles the wait, up to an hour. Restarting the app doesn't reset the count. Checking a password no longer freezes the app for a moment. New master passwords need at least 6 characters; a shorter one you already use keeps working. The installed app no longer has DevTools or the reload shortcut (Ctrl+Shift+I and Ctrl+R on Windows, Cmd+Option+I and Cmd+R on macOS). Applies on Windows and macOS.
- **Dropping a link or file onto the sidebar or title bar no longer replaces the app.** Dragging a link out of a service (or a file from the desktop) and letting go over the sidebar or title bar used to load that page in place of Largs Hub, with the same access to your settings and services as the app itself. It's now ignored. Links the app itself opens in a new window go to your browser. Only Largs Hub's own page can change settings, the workspace lock or your services, and the download folder can only be set with the folder picker. Applies on Windows and macOS.
- **Google sign-in sees a normal Chrome browser on macOS too.** Largs Hub told websites it was Chrome on Windows even on a Mac, while the page itself could still see it was running on Electron. Google's sign-in notices mismatches like that, so Google Chat and Gmail could still answer "This browser or app may not be secure". Services now present themselves consistently as Chrome on the system you're actually using: Windows on Windows, macOS on a Mac, with the right system version and processor type. The page-level browser details no longer mention Electron. This covers service pages, Messenger call windows and link previews.
- **Camera and microphone are now a per-service switch, and only the service itself can use them.** Right-click a service and choose **Camera & microphone**. It starts on for services with calls (Messenger, WhatsApp, Slack, Discord, Telegram, Gmail and Google Chat), so Slack huddles, Discord voice and video, and Google Chat and Meet calls in Gmail now work, where before only Messenger and WhatsApp could use the camera and mic. It starts off for other services, including ones you add by URL; turn it on if one needs it. Access used to be granted to any page shown inside Messenger or WhatsApp, including sign-in pages and content embedded from other sites. It now goes only to the service's own pages. Applies on Windows and macOS.
- **Behind the scenes: the largest files split into smaller pieces.** The Messenger automation panel, the Settings page, the Add service dialog, the app shell, the main process entry point, the Messenger automation scheduler, the updater, the service IPC handlers, the saved message lists picker and the sidebar were broken into focused parts, and their form, update-status, add-service, keyboard-shortcut, window-size saving, overlay, scheduling, release-picking, service-list, list search and paging, and sidebar reordering logic now has automated tests. Nothing should look or behave differently on Windows or macOS. For contributors: `npm run build` and `npm run dev` now clear `dist-electron/` first, so a file left over from an older build can't be loaded in place of the current one.
- **Behind the scenes: service views and Messenger automation reorganised.** The two largest parts of the app were split into smaller, focused pieces, and the logic that decides which service is on screen (including keeping services hidden while the workspace is locked) now has automated tests. Nothing should look or behave differently on Windows or macOS.

## [0.1.66] (2026-09-22)
- **Turning a service's Sound off now silences its notifications too.** Sound off muted the page itself, but the chime that comes with each notification is played by the system (Notification Center on macOS, the toast sound on Windows), so messages still made a sound. While Sound is off, the service's notifications now arrive silently. Turning Sound back on brings the chime back, without reloading.

## [0.1.65] (2026-09-22)
- **Turning a service's Notifications off now stops its pop-ups.** The switch only hid the unread count, so the service kept sending native notifications (Notification Center on macOS, toasts on Windows). The service's page is now refused permission to notify while the switch is off, and allowed again when you turn it back on, without reloading.

## [0.1.64] (2026-09-22)
- **Todo is now the Tasks web app.** The Todo service loads [tasks.ralphlargo.com](https://tasks.ralphlargo.com) like any other web service, so it's the same list you use from your phone. It gets updates when the site does, without an app release. Your existing Todo service switches over by itself. Sign in once with the site's password. Tasks already in your Notion database are all there. The app's own copy of the list and its saved Notion connection are removed, so a Todo list that was never connected to Notion doesn't carry over.
- **A shorter menu for Todo.** Right-clicking the Todo service no longer offers **Sound**, **Notifications**, **Blur when inactive** or **Privacy mode**, which don't do anything for a task list. If any of them was switched on for Todo, it's switched back off.
- **Sidebar icons no longer stay faded after a drag.** Holding the mouse on a service icon, or dragging one and letting go outside the sidebar, could leave the icon faded and shrunk as if it were disabled, until you dragged something else. This happened most on macOS, where a slightly long click on the trackpad was enough. The icon now goes back to normal as soon as you let go.
- **Ctrl+1–9 keeps working after you land on a disabled service.** Switching to a disabled service with Ctrl and a number from inside another service left the keyboard in that service's page, now hidden, so the next Ctrl+number did nothing on macOS until you clicked the window. The keyboard now goes back to the app whenever no service page is on screen, on Windows and macOS alike.
- **Updates install by themselves on macOS.** Updating on a Mac used to open the downloaded `.dmg` and leave you to drag Largs Hub into Applications. Now, like on Windows, the app closes when the download finishes, replaces the old version in Applications, deletes the downloaded `.dmg` and reopens on the new version. If it can't replace itself (still running from the `.dmg`, or no permission to change Applications), it opens the `.dmg` as before.
- **README brought up to date for macOS.** Download links for both Macs at the top, macOS behaviour spelled out (traffic-light window buttons, menu-bar tray, in-place updates, packaging on a Mac), features that were missing from the list (privacy cover, workspace lock, tray, launch at login, find in page, zoom, custom icons), and the outdated parts fixed: the Node version, the file layout, and how updates work.

## [0.1.63] (2026-09-21)
- **Unread counts show up on battery.** On a laptop running on battery, services you weren't looking at stopped checking for new messages, so Messenger and WhatsApp showed no count in the sidebar at all. They now keep checking on battery, once a minute instead of every 20 seconds, and the service on screen still updates right away. This was most noticeable on MacBooks, but applied to Windows laptops too. Minimizing the window also no longer stops the checks, so the unread count on the Dock or taskbar keeps up while the window is minimized.

## [0.1.62] (2026-09-21)
- **The Changelog page shows each release under its version number.** The changes in the version you have installed were listed as **Unreleased**, because the version heading was only added to the changelog after the app had been built. Builds now include it.

## [0.1.61] (2026-09-21)
- **Disabling a service ends its Messenger automation, after asking.** If the service has automation running, unticking **Enabled** now asks you to confirm first. Once you confirm, its scheduled messages, interval messages, emoji bursts, call cycles and auto-stop timer all stop at once, and the automation indicator goes away. Before, a task only noticed on its next run, so a message scheduled for later stayed listed, and still counted as running, until then. Removing a service does the same.
- **Removing a service's custom icon sticks.** Clicking **Remove** on an uploaded icon while editing a service and then saving left the old icon in place. The file was deleted, but the service still pointed at it. The service now goes back to its built-in icon (a service still named **Messenger** gets the Messenger icon again), or its initial if it has none, and the uploaded file is deleted from disk when you save. Cancelling the edit keeps the original icon, which used to break.

## [0.1.60] (2026-09-21)
- **Help for installers that won't open.** The README now covers what to do when Windows blocks the installer (unblock it from **Properties** or with `Unblock-File`) or macOS says the app "Not Opened" (**Open Anyway**, or one Terminal command), and why these warnings appear.
- **Mac-style window buttons on macOS.** On a Mac the title bar uses the native red, yellow and green buttons at the top left, lined up with the rest of the bar, instead of the Windows-style minimize, maximize and close buttons on the right. Windows keeps its buttons as they were.

## [0.1.59] (2026-09-21)
- **Largs Hub runs on macOS.** Every release now includes a Mac download, one for Apple Silicon and one for Intel. Open the `.dmg` and drag Largs Hub into Applications. The app isn't notarized by Apple yet, so the first time you open it, approve it under **System Settings → Privacy & Security → Open Anyway**. When there's an update, the Mac app downloads and opens the new `.dmg` for you to drag in, instead of offering the Windows installer.

## [0.1.58] (2026-09-21)
- **Gmail's badge keeps up with your inbox.** The unread count came from Gmail's feed on a fixed 20-second timer, so a new email could take that long to appear on the badge — and reading one took up to 40 seconds to clear it, because a lower count had to be seen twice before the badge believed it. The badge now checks the feed the moment Gmail's own count changes, with a second look a few seconds later in case the feed is lagging, and a count from the feed drops straight away. The 20-second check stays as a backstop.

## [0.1.57] (2026-09-15)
- **See which number opens which service.** Ctrl+1 to Ctrl+9 already jumped between services, but nothing showed which number was which. Hold **Ctrl** on its own for two seconds and the first nine services in the sidebar get their number. Keep holding Ctrl and press a number to hop; the numbers go away when you let go. A quick Ctrl+C or any other Ctrl shortcut won't bring them up, and it works wherever the keyboard is: inside a service or anywhere else in the app.
- **Read what's new without leaving the app.** A new icon beside the settings gear in the title bar opens a **Changelog** page with every release's notes, newest first. The version you have installed is marked, and links open in your browser.
- **Schedule a task for any day.** Every unfinished task has a calendar button beside the move-to-tomorrow arrow. It opens a small date picker; pick a day and the task leaves the list and lands at the end of that day's list, syncing to Notion like any other edit. The day the task is on now is highlighted and earlier days are greyed out, since an unfinished task on a past day would just roll straight back onto today. The arrow keys move around the picker, Page Up and Page Down change month, and Escape closes it.

## [0.1.56] (2026-09-15)
- **See your Todo list by the month.** A calendar button beside the day's controls swaps the list for a month grid. Every day shows how many tasks were done on it and how many are still pending, with the month's totals above the grid. Step between months, jump back to this one with **Today**, or click any day to open its list. Unfinished work always moves onto today, so earlier days show what got done and today onwards shows what's still to do.

## [0.1.55] (2026-09-04)
- **Locking your PC locks the workspace.** With security controls on, the app used to wait out the **Lock after** countdown even when you had locked Windows and walked away — anyone waking the machine into your session found the workspace open behind it. The app now locks the moment the machine's lock screen appears, so the master password screen is already waiting when you come back.

## [0.1.54] (2026-09-03)
- **New tasks land at the top of the Todo list.** Typing a task used to drop it at the bottom of the day, under everything already there — on a long list the thing you just added was the one you couldn't see. It now appears directly under the composer, with the rest of the day sliding down to make room. Dragging still puts any task wherever you want it.
- **Push a task to tomorrow without retyping it.** Every unfinished task has an arrow beside the delete button; clicking it moves the task off today and onto the next day, where it sits at the end of that day's list — the same place the overnight carry-over would have put it. The row collapses out of today as it goes, and the move syncs to Notion like any other edit.

## [0.1.53] (2026-09-02)
- **Password boxes can show what you typed.** An eye button sits at the right of every password field — the lock screen, setting or changing the master password, and the Notion integration secret — so you can check a long password before committing to it instead of typing it blind. Fields still start hidden, and the eye is skipped when tabbing through a form.
- **Unfinished tasks follow you to today by themselves.** The Todo list used to offer a "Carry over N from yesterday" button, which only reached back one day and only if you noticed it. Open tasks from any earlier day — a Friday you never got through, a whole quiet week — now move onto today the moment you open the list, and they grow into place so you can see what arrived. Completed tasks stay on the day you finished them, and a list left open overnight rolls onto the new day on its own instead of still saying "Today" over yesterday's work. The moves go to Notion like any other edit.
- **Google sign-in works in the app's services again.** Signing in to Google Chat (and anything else that goes through a Google account page) ended at "Couldn't sign you in — this browser or app may not be secure". The services already claimed to be Chrome, but every request still carried a second, quieter identity alongside it that named Electron, and that is what Google was reading. Services now present themselves as Chrome consistently, so the sign-in pages let you through.

## [0.1.52] (2026-09-02)
- **Google Chat is one of the presets.** It sits in the add-a-service grid between Gmail and LinkedIn, with its own icon, so adding it no longer means going through **Custom** and typing the address yourself. Signing in works through the Google account pages the other Google services already use.
- **The app's prompts are the app's own now.** Removing a service and "Clear data and sign out" used to hand you a Windows system dialog — grey title bar, blue system text, buttons in the wrong place — dropped into the middle of a dark app. Both now ask in a proper Largs Hub dialog, with the destructive button in the app's red and Cancel taking focus so a stray Enter can't remove anything. Behind that, every dialog in the app (add or edit a service, crop an icon, set a master password) shares one shell, so they open, close, trap focus and dismiss on Escape identically — and they now fade rather than fly if your system asks for less motion.
- **Open the Notion database a Todo list is synced to.** The Todo settings menu (the gear beside the day) has a new **View database in Notion** entry above Disconnect; it opens the connected database in your browser. Until now the only way back to it was to have kept the link, or to go hunting through Notion. It shows whenever a database is connected — including a half-finished connection you're still deciding about — and disappears when you disconnect.
- **Crop an uploaded service icon before it's used.** Picking an image for a service now opens a square crop step: drag the image to reposition it, zoom to fill the frame, then **Use image**. Icons are drawn in a square tile, so a wide screenshot or an off-centre photo used to be squeezed into one with no say in what showed. Cancelling the crop leaves the icon you had — nothing is written until you accept it — and the arrow keys reposition the image for anyone not using a mouse. The result is saved as a PNG, so a logo with a transparent background stays transparent.
- **The add-a-service grid is in alphabetical order.** The presets used to sit in no particular order, so finding one meant reading every tile: Discord, Gmail, LinkedIn, Messenger, Notion, Reddit, Slack, Telegram, Todo, Twitter / X, WhatsApp. Searching narrows the same order, and the **Custom** tile stays at the end where it belongs.
- **One download toast, not a column of them.** Downloading several files used to open a separate toast per file, stacking them up the side of the window. There is now a single toast that counts the batch off in place — "Downloaded 1/2" while the rest are still coming in, "Downloaded 2/2" once they land — with the newest file's name beside it. A cancelled download is taken back out of the total rather than leaving the count stuck. Dismissing the toast ends the batch, so the next download starts counting from one again.
- **A password on the workspace.** Settings → Security has a new **Add Security Controls** toggle. Switch it on and you're asked to set a master password; from then on the app opens on a lock screen at every launch. Leave the window minimized (or tucked in the tray) and a countdown starts — come back before it runs out and you go straight back to work with no prompt, come back after it and the lock screen is waiting. **Lock after** sets that delay: 5, 10 or 30 minutes, 10 by default. The countdown is kept by the app itself, so a hibernating service or a sleeping machine can't quietly skip it. **Change Master Password** replaces the password once you've entered the current one. Switching the toggle back off leaves the password in place, so switching it on again asks for nothing. What's stored is a salted hash, never the password — but the settings file is plain text on disk, so treat this as a screen lock against someone walking up to your machine, not as encryption of the workspace.
- **Automations survive moving around the app.** A running automation — most often a call cycle — could vanish from Running tasks for no visible reason. Anything that rebuilt a service's view took its automations with it: hibernating an idle service, changing a service's URL, "Clear data", or closing the window while it kept running in the tray. The call cycle was hit hardest because it checks the conversation every two seconds, so it was almost always mid-check when the gap happened. A missing view now just pauses the task — it shows "Waiting for the service to load" and picks up where it left off when the service opens again. Only removing or disabling the service ends its automations.

## [0.1.51] (2026-09-01)
- Settings rows line up properly. Each setting's name and its toggle, dropdown or slider now sit on one line — name left, control right, vertically centred — at every window width. In a narrow window the control used to drop onto its own line underneath the description, which read as a separate item from the setting it belonged to.

## [0.1.50] (2026-09-01)
- Existing **Pomodoro** services now really do come across as **Todo** lists. After the rename they still carried the old type in your saved settings, which nothing recognised any more — the service opened as a blank pane and behaved like an ordinary web page. They are converted once on launch, keeping their tasks, their Notion connection and any name you had given the list.

## [0.1.49] (2026-09-01)

- The **Pomodoro** service is now simply **Todo** — a plain daily task list. The focus timer is gone: no ring, no clock, no start/pause/skip, no per-task session tally, and the Focus/Break length settings have been removed from Settings. Everything else the list did stays: add, edit, check off, delete, drag to reorder, step through days, and carry unfinished work over to the next day. Existing Pomodoro services, their tasks and their Notion connection carry across on first launch under the new name and icon; nothing needs re-adding.
- **Checking a task now dissolves it.** Its letters blur and fade away one after another, left to right, and the row closes the gap behind them. Long tasks dissolve at the same pace as short ones rather than dragging on, and the whole thing is skipped if your system asks for reduced motion.
- **Finished tasks are filed away instead of struck through.** A **Done tasks** button sits at the foot of the list with the day's count beside it; open it to see them, uncheck one to send it back to the list. The strikethrough is gone — a crossed-out task was still a full line of text to read past.
- **Adding a task no longer means scrolling.** The add-a-task box has moved to the top of the page, directly under the day, and stays pinned there while the list scrolls beneath it — on a long list the composer used to sit at the very bottom, out of reach. It takes the caret the moment you open the service, so a new task is one keystroke away.

## [0.1.48] (2026-08-29)

- Removed the **Close when idle** setting and the auto-quit behaviour behind it. The app never closes itself now — it stays open until you close it.

## [0.1.47] (2026-08-24)

- New **tray icon**, so the app can keep running with the window out of the way instead of the choice being "window on screen" or "not running". Two settings (both off by default, so nothing changes unless you turn them on): **Close to tray** and **Minimize to tray**. The tray icon carries the unread total, left-clicking restores the window, and its menu jumps straight to any service — with its own unread count beside it — or quits properly.

- Accessibility: every icon-only button now has a name a screen reader can read — window controls, the settings gear, back/forward/reload, the sidebar services (which also announce their unread count) and the settings switches, none of which announced anything before. **Escape** closes the add-service, link-preview and automation panels, Tab stays inside a dialog while it's open and returns to where it came from on close, keyboard focus is now visible everywhere, and services can be reordered from the keyboard with **Alt+Up/Down** instead of only by long-press-and-drag.

- Services no longer scrape their pages every three seconds around the clock. The service you're looking at still updates that fast; ones in the background drop to every 20 seconds, and polling stops altogether while the window is minimized, the machine is asleep, or you're on battery — with a catch-up check the moment you come back. Unread counts that arrive via the page title are unaffected, so most services still update instantly.

- The app no longer closes itself after an hour without asking. That behaviour was hardcoded, undocumented and had no exemptions — it would quit during a call, mid-focus-session, or while a message was scheduled to send later, taking the unfinished work with it. It is now a setting (Settings → General → Close when idle), **off by default**, and even when switched on it stays open while audio is playing, a focus timer is running, or automation is pending.

- Hibernation no longer silently kills work you left running in a background service. A service with running Messenger automation, playing audio, or a download in progress is now skipped by the idle sweep — it used to be torn down, taking every automation task with it and leaving the panel showing an empty list with no explanation. Once the work finishes the service becomes eligible again straight away.

- Messenger automation now survives closing the app. Tasks and an armed auto-stop are saved and picked back up on launch: repeating ones restart, a scheduled send still in the future is re-armed, one missed by under an hour is sent on opening, and one missed by longer is skipped with a note in the panel rather than firing hours late. Long waits are also re-checked against the clock, so a scheduled send no longer drifts when the machine sleeps.

- A running Pomodoro session survives closing the app. It used to be thrown away entirely — including the focus sessions it had banked toward a task — which made the focus count untrustworthy. On reopening, any phases that finished while you were away are counted and the timer comes back paused where it got to, rather than silently resuming. Focus and break lengths are now settings (Settings → Pomodoro) instead of a fixed 25/5.

- You can now add any web app by address, not just the eleven presets. A **Custom** tile at the end of the add grid opens a name/address/icon form, the name is filled in from the address as you type (`app.slack.com` becomes "Slack"), and a bare address like `mail.proton.me` is accepted. Searching for something with no matching preset now points you at it instead of showing an empty grid.

- Uploaded service icons are no longer left on disk forever. Replacing an icon, cancelling out of the icon picker, or removing a service now deletes the file it was using, and icons abandoned by earlier versions are cleaned up at startup. An icon shared by two services is only deleted once nothing points at it.

- Downloading a file whose name already exists in your download folder no longer overwrites the old one without asking. It saves alongside it as `report (1).pdf`, the way a browser does. This only affected people with a custom download folder set.

- Internal: added tests for the checks that decide whether a service is valid enough to save and when an unread badge is allowed to drop. Both were untested and both are places where a regression shows up days later as odd behaviour — an edit that silently doesn't save, or a badge that blinks.

- Fixed the **Sound** item in a service's right-click menu toggling from stale state: if the service was muted or unmuted elsewhere while the menu sat open, clicking Sound could set it back to what the menu showed instead of flipping the current value. All five per-service toggles now share one implementation, so the menu and the rest of the app can't disagree again.

- Internal: the data types passed between the app's window and its background process are now declared once and shared, instead of being written out three times with nothing checking they matched. No visible change — a mismatch that used to surface as a runtime bug is now a compile error.

- Internal: the layout numbers that keep native views lined up with the interface around them (sidebar width, titlebar height, link-preview geometry) now come from one shared module instead of being typed out separately in each layer. No visible change — it removes a class of misalignment bug.

- Documentation and CI-only commits no longer publish a new version, so you stop getting update prompts for changes that don't affect the app. Behind the scenes CI now builds and packages the app on Windows, checks formatting, and pins the same Node version the release uses, so a packaging break is caught before it ships.

- The Messenger automation panel now sizes itself to the window. It no longer shrinks to an unusable sliver on a small window or stretch into a half-empty wall of form on a large display, its side-by-side fields stack when space is tight, and on a very narrow window it takes the whole pane instead of leaving a useless strip of Messenger beside it.

- New issues opened on GitHub are assigned to the maintainer automatically. Repository housekeeping only — no change to the app.

## [0.1.46] (2026-08-24)

- The Emoji tab in the Messenger automation panel now has a **Recent** pane: every emoji you burst is remembered, newest first, so starting the same one again is a single click. The pane only ever shows emojis you have used yourself — nothing is pre-filled. The list is shared across services and survives a restart.

- New **Random list** tab in the Messenger automation panel. Save named lists of messages once and reuse them: each time the automation fires it sends one entry picked at random, never the same one twice in a row, at a random delay between your min and max seconds. Lists are created, renamed, edited and deleted from the panel, survive a restart, and are shared across every Messenger service. The picker has a search box and pages once you have more than ten. Editing or deleting a list never disturbs a task already running from it.

- Service tabs now behave like browser tabs. **Ctrl+F** opens a find bar above the page with a match counter and next/previous (Enter and Shift+Enter step through, Esc closes). **Ctrl+`+`**, **Ctrl+`-`** and **Ctrl+0** zoom a service, each service remembers its own zoom across reloads and restarts, and the titlebar shows the current percentage with one click back to 100%. Right-clicking a misspelled word now offers corrections and "Add to dictionary", and the right-click menu has Cut, Copy, Paste, Paste as plain text and Select all in text boxes.

- Releases are now built from the newest commit on `main`. If you push again while a release is still building, that run is cancelled and restarted on the newer commit, so the version bump, tag and changelog can no longer describe an older state of the code. The typecheck, lint and test checks work the same way on every branch and pull request.

- Settings no longer sits flush against the edges of the window. A global CSS reset was quietly cancelling every spacing class in the app, so the page lost its top, bottom and right gutters and the rows lost their breathing room. The reset is now scoped properly, Settings has its margins back at every window size, and the column is a little wider on large screens.

- Privacy: removing a service now really forgets the account. Its cookies, site data and cache are deleted instead of being left on disk forever, leftovers from services removed by earlier versions are cleaned up at startup, and a new "Clear data and sign out" item in the service right-click menu resets a stuck login without removing the service.

## [0.1.45] (2026-08-24)

- Sidebar unread badges no longer sit blank until a count changes — they now load the current counts as soon as the interface starts.

- The updater no longer offers a "update" that would actually downgrade you. It now compares version numbers properly, so an older or unusual release tag is ignored instead of being installed on every check.

- Security: a link to a lookalike domain (`evilnotion.so` for a Notion service) could open inside the logged-in service tab, with that tab's cookies and permissions. Domain matching now requires a real boundary, so only the service's own domain and known sign-in providers load in place.

- Removed an unused update screen, a duplicate copy of the service icons, and a stored setting nothing read. No visible change — the duplicates were dead weight that made edits look like they did nothing.

- The app reopens on the service you were last using instead of always starting on the Welcome screen. If that service has since been removed or disabled, you get the Welcome screen as before.

- The window no longer maximizes every time the app starts. It reopens at the size and position you left it at, which matters most after an auto-update, since that closes and reopens the app for you. If you had it maximized, it still comes back maximized.

- Editing a service's URL to something invalid no longer looks like it saved and then quietly keeps the old address. The form now shows an error, and a bare address like `mail.proton.me` is accepted and completed to `https://`.

- Security: the internal `custom-icon://` address used to load uploaded service icons could be pointed at any file on your machine, and any page loaded in a service tab could ask for it. It now refuses anything outside the icon folder and is only available to the app's own interface.

## [0.1.44] (2026-08-24)

- Tasks containing a link render properly again. A long link used to break onto its own centred lines instead of flowing with the words around it, and the strikethrough on a completed task drew a single stripe across the middle of a multi-line task rather than through each line. The checkbox now lines up with the first line of a long task instead of floating in the middle.
- The Settings page has a proper gutter again — rows were sitting flush against the left and right edges in a narrow window.

## [0.1.43] (2026-08-24)

- The installer downloaded by an in-app update is now deleted on the next launch instead of being left in your temp folder for good.

## [0.1.42] (2026-08-24)

- Marking a Messenger conversation as unread now raises the badge count. Only genuinely new messages were being noticed before, because Messenger doesn't change the tab title when you mark a thread unread by hand. Facebook's notification count is still kept out of the Messenger badge.

- The unread count on the Windows taskbar icon now actually appears. It was being drawn in a format Windows can't read, so nothing was ever shown; the badge is now a real image, stays legible on high-DPI screens, shows "99+" past 99, and comes back after the window is minimised and restored.

- The Pomodoro page now fits a small window. At the minimum window size the focus ring took up almost the whole page and left no room for the task list; it now shrinks as the window gets shorter, and the padding and day heading tighten up when the window is narrow.
- Settings rows no longer run together in a narrow window — stacked rows get real spacing between them and use the full width instead of being indented.

## [0.1.41] (2026-08-24)

- Links inside a Pomodoro task are now detected automatically. They appear underlined in the accent colour, and clicking one opens it in your default browser instead of dropping the task into edit mode — clicking the text around a link still edits it as before. Both `https://…` links and bare `www.` addresses are picked up, and trailing punctuation stays out of the link.

## [0.1.40] (2026-08-24)

- The Pomodoro view has been redesigned around the timer. The focus session is now the largest thing on the page — a full-size ring with the clock inside it — and it stays on screen even when nothing is running, with a Start focus button that picks up your next unfinished task in one click. The day is a proper header with the date beneath it, progress reads as a real count, and the day's completed sessions are tallied under the timer.
- Task rows lost their individual boxes: the list is now separated by hairlines, with the row you're focusing on marked by an accent edge. The tomato emoji next to a task has been replaced by small drawn bars, and the delete and timer buttons on each row are now reachable by keyboard instead of appearing on hover only.
- Muted labels across the Pomodoro view were failing readability contrast against the page background and have been darkened; red, green, and amber now follow the light theme properly instead of staying dark-theme pastels.

## [0.1.39] (2026-08-24)

- New **Pomodoro** service: a daily task list with a 25/5 focus timer. Add tasks with Enter, check them off, edit inline, delete, drag to reorder, and step through days with the arrows (or jump back with "Today"). Unfinished work moves forward with a one-click "Carry over" button, the header tracks your progress for the day, and starting a focus session on a task keeps the timer running even while you're in another service. Everything is animated — ticking a task draws its checkbox, strikes the label through, and sinks it to the bottom — and all of it turns off if your system asks for reduced motion.
- Pomodoro works with no setup and no account: tasks are stored on your device. Connecting a Notion database is optional — do it and your tasks sync both ways in the background, with a sync indicator in the header, offline edits queued until you're back online, and your API key stored encrypted.
- The **Notion Note Taker service has been removed** and is replaced by Pomodoro. Existing Note Taker services now show a notice explaining the change with a button to remove them; the notes in your own Notion database are left untouched, and the app's stored copy of that integration key is deleted.

- Messenger automation has a new "Auto-stop" setting: pick a number of minutes and every automation running for that Messenger service is cleared when the timer runs out. The countdown keeps going while the panel is closed, shows how long is left, and can be cancelled at any time.

## [0.1.38] (2026-08-12)

- The Settings page now adapts to narrow windows: each setting's control drops below its label instead of being squashed, sliders stretch to the available width, long paths wrap instead of being cut off, and the page padding tightens up.

## [0.1.37] (2026-08-12)

- Privacy mode now has a second, horizontal cover that hides part of the page from the left edge, with its own size and opacity sliders alongside the existing (vertical) ones. Any cover size can be set to 0 to turn that cover off.

## [0.1.36] (2026-08-12)

- New "Privacy" section in Settings: sliders for how much of the page the privacy cover hides and how opaque it is. Changes apply immediately to every service with privacy mode on.

- The "Download complete" alert no longer disappears on its own after a few seconds — it stays until you close it with its new ✕ button. Multiple alerts stack above one another, follow the window when you move it, and hide while the app is minimized.

## [0.1.35] (2026-08-12)

- New "Privacy mode" option in a service's right-click menu: hides the top half of the service, leaving only the bottom 50% visible. The setting is remembered per service and stays applied across reloads and navigation.

## [0.1.34] (2026-08-08)

- Fixed the in-app updater not reopening the app after installing an update — the silent installer now relaunches Largs Hub when it finishes.

- Call cycle: attempts now use a random min/max delay like the other automations ("call every 30-120s") instead of one fixed wait.

- Call cycle: the cycle now cancels itself as soon as the conversation shows you were noticed — a new reply, a "Seen" receipt, or a typing indicator — hanging up the ringing call. The panel shows why it stopped. Answering the call still stops the cycle and keeps the call open.

## [0.1.33] (2026-08-06)

- The app now closes itself automatically after 1 hour with no interaction (no clicks, typing, scrolling or window focus/move/resize anywhere in the app). Background activity like notification checks and Messenger automations does not count as interaction, so an unattended app will still close.

- Call cycle: call popups opened by the cycle now start minimized and never steal focus, so ringing doesn't interrupt what you're doing; the popup pops back up automatically once the call is answered. Calls you place manually in Messenger still open normally.

## [0.1.31] (2026-07-17)

- Call cycle: the "Ring seconds" field is now labelled "Wait to ring (s)" with clearer help text — it sets how long the app waits before closing the call popup and restarting the cycle
- Call cycle: the call popup now shows a live "Ending call in Ns" countdown so you can see when the ring will stop and the cycle restarts (it disappears if the call is answered)
- Call cycle: fixed the call popup not closing on its own — Messenger's "Leave site?" prompt no longer blocks it; the app now hangs up the call cleanly and force-closes the popup when the ring time is up (or when you stop the cycle)
- Call cycle: call popups opened by the cycle now open muted (no ringback/call audio), since you're not actively on them; calls you place manually in Messenger are unaffected and stay audible

- Clicking an external link in a service no longer redirects the service away or opens your default browser — external links are ignored on click, so the service never gets blanked out. Open a link by right-clicking it and choosing "View Link" (in-app preview popup)

- Messenger voice/video calls now open in an in-app popup window (still signed in, with working audio/video) instead of your default browser — fixes calls blanking the Messenger view and lets the automation "start call cycle" run inside the app. The popup also auto-clicks "Start call" so the call connects automatically instead of stopping on the "Ready to call?" screen
- Messenger "Call cycle" automation now rings and hangs up on its own: it calls in the in-app popup, waits a configurable "ring seconds" for an answer, hangs up and retries after "wait seconds" if unanswered, and stops (keeping the call open) once the call is answered

## [0.1.30] (2026-07-12)

- Fixed Messenger unread counts not showing: detection now reads Messenger's current UI (Chats badge and unread markers) instead of relying only on the old favicon-badge trick

## [0.1.29] (2026-07-12)

- Gmail badges now count only the Primary inbox tab instead of the whole inbox, so unread Promotions/Social mail no longer inflates the count to 99+

## [0.1.28] (2026-07-12)

- Notion Note Taker no longer reloads the whole board every time you open it — notes now show instantly from the previous visit while refreshing in the background
- Gmail unread badges are now sourced from Gmail's own feed (using your existing login) instead of scraping the tab title, fixing incorrect Gmail notification counts; if the feed is unavailable it falls back to the old behavior
- Notification counting was restructured into per-service badge adapters separated from badge rendering, so a service changing its UI can no longer break other services' badges
- Reconnecting the Notion Note Taker to a database that already holds your notes (e.g. after deleting and re-adding the service, or reinstalling) now offers to keep the existing notes instead of only allowing the database to be emptied
- Dev: added ESLint (typescript-eslint) + Prettier, a Vitest unit test suite covering the pure logic in the Notion notes, Messenger automation, and badge adapter modules, and a GitHub Actions CI workflow running typecheck, lint, and tests on every pull request
- Dev: split the 1400-line electron/main.ts into focused modules (store, service views, downloads, updater, and IPC handlers for services/settings) with no behavior changes, making future changes easier to review

## [0.1.27] (2026-07-12)

- Added optional service hibernation (Settings → General) — services left idle past a chosen interval (15 min / 30 min / 1 hour) are unloaded to free memory and reload automatically on next click; logins are preserved
- Fixed duplicate download notifications (repeated "open folder"/toasts) that could occur after a service was edited, disabled and re-enabled
- Fixed duplicate download alerts (and download settings being applied multiple times) after editing a service's URL
- Fixed the download-complete alert rendering incorrectly for file names containing characters like # or %
- Services can no longer silently access the camera, microphone, location, or clipboard — permission requests are now denied by default (Messenger/WhatsApp keep camera and mic access for calls)
- Notion Note Taker API keys are now stored encrypted on disk instead of in plaintext (existing keys migrate automatically)
- Service data is now validated before being saved, and service URLs must be http or https
- App updates are now verified before installing: downloads are restricted to trusted GitHub hosts over https and checked against the release's official checksum

## [0.1.26] (2026-07-12)

- Fixed a security issue where custom icon file names could be used to write or delete files outside the app's icon folder

## [0.1.25] (2026-07-11)

- Added a Notion Note Taker service — a built-in Google Keep-style notes app backed by your own Notion database: connect with a Notion API key + database ID (with a guided setup and a safety prompt to empty non-fresh databases), write text or checklist notes with image uploads, pin notes, toggle checklist items from the board, and edit notes in a Keep-like masonry layout

## [0.1.24] (2026-07-11)

- Added a Messenger automation panel — a titlebar button opens a right-hand side panel (70/30 split, keeping the conversation visible) to send or schedule messages, run interval message/emoji loops and voice-call cycles on the active Messenger service, with a live task list and stop controls

## [0.1.23] (2026-07-10)

- Update Committer Name

## [0.1.22] (2026-07-10)

- Add confirmation dialog for service removal
- Added "View Link" to the service context menu — opens links in an in-app modal instead of navigating the service

## [0.1.21] (2026-04-08)

- Added minimum minimize width

## [0.1.20] (2026-04-03)

- Add "Save Image" to the context menu

## [0.1.19] (2026-04-03)

- Updated images in README

## [0.1.18] (2026-04-03)

- Added blur effect on services when the app is not in focus ("Blur when inactive")
- Added startup and download settings options
- Fixed download settings logic
- Fixed build issue

## [0.1.17] (2026-04-02)

- Fixed Ctrl + number shortcut not working when focus is inside a service
- Added initial settings page
- Added "Copy Image" when viewing an image inside a service

## [0.1.16] (2026-04-01)

- Version bump only (no changes)

## [0.1.15] (2026-04-02)

- Use the default Electron icon in dev mode
- Added UI for disabling/enabling a service
- Fixed gear icon hiding services when clicked
- Fixed Messenger focus on Alt + Tab
- Notification enhancements

## [0.1.14] (2026-04-01)

- Added edit service functionality
- Allow users to upload a custom icon for their services

## [0.1.13] (2026-04-01)

- Improved context menus
- Update app manually once user clicks update
- Removed stats data

## [0.1.12] (2026-04-01)

- Added Ctrl + number shortcut for switching services
- Changed Add icon to Home icon
- Added zustand to handle notifications
- Services can be dragged to change their order
- Changed "Add Your First Service" to "Add Service" when services exist
- Added new context menu items (Disable Sound, Enable/Disable)

## [0.1.11] (2026-03-31)

- Open the app in full screen view by default

## [0.1.10] (2026-03-31)

- Automatically reopen the app after downloading the latest update

## [0.1.9] (2026-03-31)

- Load services automatically on startup
- Fixed notification badges for several services

## [0.1.8] (2026-03-31)

- Updated task manager name

## [0.1.7] (2026-03-31)

- Silent download and install of updates

## [0.1.6] (2026-03-31)

- Navigate Gmail in the actual view instead of a popup window

## [0.1.5] (2026-03-31)

- Added manual update for the app

## [0.1.4] (2026-03-31)

- Prevent Windows from treating the app as unsecure

## [0.1.3] (2026-03-31)

- Added settings page
- Centered content on the update page

## [0.1.2] (2026-03-31)

- Added light/dark mode toggle
- Converted webp images to png files
- Updated build meta descriptions, icons, and title
- Changed screenshot in README

## [0.1.1] (2026-03-31)

- Initial release
- Add and manage multiple web services in a single window
- Spoof user agent so sites like WhatsApp Web don't reject Electron
- Welcome screen UI and responsive layout
- Improved add service modal layout with open animation
- Context menu always available for services
- Title bar and header layout improvements
- OS stats display in the sidebar
- GitHub release actions for automatic updates
