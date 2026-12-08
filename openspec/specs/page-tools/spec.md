# page-tools Specification

## Purpose

Gives each service page the tools of a desktop browser: a native right-click menu (editing, links, images, page link, find and zoom), an in-app link preview, find in page, per-service zoom, back/forward/reload, and Reddit helpers (video download and removal of the "Get the app" sheet).

## Requirements

### Requirement: Native right-click menu on service pages

Right-clicking inside a service page SHALL open a native menu that renders above the page. The menu SHALL always end with the page-wide items "Copy Page Link" (when applicable), "Find in page", "Zoom in", "Zoom out" and "Reset zoom", separated from any context-specific items above them, so it is never empty.

#### Scenario: Right-click on plain page content

- **WHEN** the user right-clicks an empty area of a service page
- **THEN** a menu opens with Copy Page Link, Find in page, Zoom in, Zoom out and Reset zoom

### Requirement: Spelling suggestions in the menu

When the right-clicked word is misspelled, the menu SHALL start with up to 5 spelling suggestions (or a disabled "No suggestions" item) followed by "Add to dictionary". Choosing a suggestion SHALL replace the word; "Add to dictionary" SHALL stop the word being flagged.

#### Scenario: Misspelled word

- **WHEN** the user right-clicks a misspelled word in a text field
- **THEN** the menu opens with spelling suggestions first, then Add to dictionary

### Requirement: Editing and selection items

On an editable field the menu SHALL offer Cut, Copy, Paste, "Paste as plain text" and "Select all", acting on that service page, with Cut, Copy and the paste items disabled when the field does not allow them. On selected non-editable text the menu SHALL offer Copy. On an editable field, when saved passcodes apply to the service and the workspace is unlocked, the menu SHALL also offer a "Fill passcode" entry ahead of the editing items.

#### Scenario: Paste as plain text

- **WHEN** the user right-clicks a text field with formatted text on the clipboard and picks "Paste as plain text"
- **THEN** the text is pasted without its formatting

#### Scenario: Selected text

- **WHEN** the user right-clicks selected text that is not in an editable field
- **THEN** the menu offers Copy

### Requirement: Image items

When the user right-clicks an image, the menu SHALL offer "Copy Image", which copies the image to the clipboard, and "Save Image", which downloads it through the app's download handling.

#### Scenario: Save an image

- **WHEN** the user right-clicks an image and picks Save Image
- **THEN** the image is downloaded

### Requirement: Link items

When the user right-clicks a link, the menu SHALL offer "View Link" (only for http and https links), "Copy Link", which copies the link address to the clipboard, and "Download File", which downloads the link target.

#### Scenario: Web link

- **WHEN** the user right-clicks an https link
- **THEN** the menu offers View Link, Copy Link and Download File

#### Scenario: Non-web link

- **WHEN** the user right-clicks a mailto: link
- **THEN** the menu offers Copy Link and Download File but not View Link

### Requirement: Copy Page Link

The menu SHALL offer "Copy Page Link", which copies the address of the page the service is currently showing (for example the open chat, post or email thread), only when that address is an http or https address. Error pages, about:blank and data: addresses SHALL leave the item out.

#### Scenario: Copy a Reddit post's address

- **WHEN** a service is showing a Reddit post and the user picks Copy Page Link
- **THEN** the post's https address is on the clipboard

#### Scenario: Blank page

- **WHEN** the service page's address is about:blank
- **THEN** the menu has no Copy Page Link item

### Requirement: Inspect Element entry point

The menu SHALL end with an "Inspect Element" item only while developer tools are allowed (debug mode on and the workspace unlocked, or an unpackaged development build while unlocked), and it SHALL open the developer tools at the right-clicked element.

#### Scenario: Debug mode off in a packaged build

- **WHEN** debug mode is off and the user right-clicks a service page
- **THEN** the menu has no Inspect Element item

### Requirement: Link preview modal

Choosing "View Link" SHALL open the link in an in-app preview over the workspace: a centred panel at most 1100 pixels wide with a 40-pixel margin to the window edges, a header showing the page's host name (without "www.") and full address, an "Open in browser" button and a Close button. The service page SHALL be hidden behind the preview while it is open, and the header SHALL follow the address as the previewed page navigates. Only one preview SHALL be open at a time.

#### Scenario: Open a preview

- **WHEN** the user right-clicks a link to https://www.example.com/article and picks View Link
- **THEN** a preview opens with "example.com" and the full address in its header and the page loading beneath it

#### Scenario: Previewed page navigates

- **WHEN** the user follows a link inside the preview
- **THEN** the header shows the new address

#### Scenario: Window resized

- **WHEN** the window is resized while a preview is open
- **THEN** the preview stays centred and keeps its margins

### Requirement: Closing the link preview

The preview SHALL close when the user presses Escape (whether the previewed page or the app has focus), clicks the Close button, or clicks the dimmed backdrop outside the panel. "Open in browser" SHALL open the preview's current address in the system browser and close the preview.

#### Scenario: Escape inside the previewed page

- **WHEN** the previewed page has keyboard focus and the user presses Escape
- **THEN** the preview closes

#### Scenario: Open in browser

- **WHEN** the user clicks Open in browser
- **THEN** the current address opens in the default browser and the preview closes

### Requirement: Link preview isolation

The previewed page SHALL run in its own temporary session, separate from every service, so it cannot read or set the services' cookies or storage; everything it stores SHALL be wiped when the preview closes; and it SHALL be denied every permission (camera, microphone, notifications, location and the rest).

#### Scenario: Previewed site asks for the camera

- **WHEN** the previewed page requests camera access
- **THEN** the request is refused without a prompt

#### Scenario: Reopening a preview

- **WHEN** the user closes a preview and opens another link to the same site
- **THEN** the site sees none of the cookies or storage from the earlier preview

### Requirement: Link preview popups and downloads

A new window the previewed page tries to open SHALL go to the system browser only if it is an http or https address, and SHALL be dropped otherwise. Downloads started in the preview SHALL follow the app's download settings.

#### Scenario: Previewed page opens a web popup

- **WHEN** the previewed page opens a new window at an https address
- **THEN** that address opens in the default browser

#### Scenario: Previewed page opens a non-web scheme

- **WHEN** the previewed page tries to open a new window at an ms-msdt: or file: address
- **THEN** nothing is opened

### Requirement: Find in page

The app SHALL open a find bar for the service on screen when the user presses Ctrl+F (Control+F on macOS too) while the service page or the app interface has focus, or picks "Find in page" from the right-click menu. The bar SHALL sit in a 44-pixel strip between the titlebar and the page, pushing the page down rather than covering it, and SHALL take keyboard focus with its text selected.

#### Scenario: Ctrl+F in a service

- **WHEN** a service page has focus and the user presses Ctrl+F
- **THEN** the find bar opens above the page with its input focused

#### Scenario: Command+F on macOS

- **WHEN** the user presses Command+F in a service page on macOS
- **THEN** the app's find bar does not open

### Requirement: Searching with the find bar

The find bar SHALL search the page as the user types, restarting from the top on every edit, and SHALL show the current match and total as "current/total", "0/0" in the error colour when nothing matches, and nothing while the query is empty. Enter or the down-arrow button SHALL go to the next match and Shift+Enter or the up-arrow button to the previous one; the arrow buttons SHALL be disabled while there are no matches. Clearing the query SHALL remove the page's match highlighting.

#### Scenario: Matches found

- **WHEN** the user types a word that appears 12 times on the page
- **THEN** the counter shows "1/12" and the first match is highlighted

#### Scenario: Step backwards

- **WHEN** the counter shows "3/12" and the user presses Shift+Enter
- **THEN** the counter shows "2/12"

#### Scenario: No match

- **WHEN** the user types text that does not appear on the page
- **THEN** the counter shows "0/0" in the error colour and the arrow buttons are disabled

### Requirement: Closing the find bar

The find bar SHALL close when the user presses Escape (in the bar, or in the service page while the bar is open), clicks its Close button, or switches to another service or Home. Closing SHALL remove the match highlighting, give the page back its full height, and return keyboard focus to the service page.

#### Scenario: Escape from the page

- **WHEN** the find bar is open, the service page has focus and the user presses Escape
- **THEN** the find bar closes and the highlighting is cleared

#### Scenario: Switching services

- **WHEN** the find bar is open and the user switches to another service
- **THEN** the find bar closes

### Requirement: Per-service zoom

Each web service SHALL have its own zoom level, chosen from the steps 50%, 67%, 75%, 80%, 90%, 100%, 110%, 125%, 150%, 175%, 200% and 250%, stopping at 50% and 250% rather than wrapping. Ctrl+= or Ctrl++ SHALL zoom in one step, Ctrl+- zoom out one step and Ctrl+0 reset to 100%, with the Control key on both Windows and macOS, whether the service page or the app interface has focus (while the workspace is unlocked).

#### Scenario: Zoom in

- **WHEN** a service is at 100% and the user presses Ctrl+=
- **THEN** the service is shown at 110%

#### Scenario: At the top step

- **WHEN** a service is at 250% and the user zooms in
- **THEN** it stays at 250%

### Requirement: Zoom from the right-click menu

The right-click menu's Zoom in, Zoom out and Reset zoom SHALL step the service's zoom the same way as the keyboard shortcuts, with Reset zoom disabled while the service is at 100%.

#### Scenario: Reset disabled

- **WHEN** a service is at 100% and the user right-clicks its page
- **THEN** Reset zoom is shown disabled

### Requirement: Zoom is remembered

A service's zoom level SHALL be saved and re-applied on every page load, so it survives navigation, reloads, hibernation and restarting the app. A stored zoom that is not a number within 50%–250% SHALL be treated as 100%.

#### Scenario: Restart

- **WHEN** a service was at 125% and the app is restarted
- **THEN** the service opens at 125%

### Requirement: Zoom indicator in the titlebar

While the web service on screen is not at 100%, the titlebar SHALL show its zoom as a rounded percentage (for example "125%"); clicking it SHALL reset the service to 100%.

#### Scenario: Reset from the titlebar

- **WHEN** the titlebar shows "150%" and the user clicks it
- **THEN** the service returns to 100% and the indicator disappears

### Requirement: Back, forward and reload

While a web service is on screen, the titlebar SHALL show Go back, Go forward and Reload buttons. Go back and Go forward SHALL move through that service's history and do nothing when there is no page to go to; Reload SHALL reload the service page. The sidebar right-click menu for a service SHALL also offer Reload. Internal app pages SHALL show none of these buttons.

#### Scenario: Go back

- **WHEN** the user opened a thread in a service and clicks Go back
- **THEN** the service returns to the previous page

#### Scenario: Nothing to go back to

- **WHEN** the service is on the first page of its history and the user clicks Go back
- **THEN** nothing happens

### Requirement: Reddit video download

On any service page whose address is on reddit.com or a subdomain, right-clicking a video (outside an editable field) SHALL add a "Download Video" item that downloads an MP4 with sound through the app's download handling: the highest-resolution ready-made MP4 Reddit offers for that player, or failing that a plain redd.it video file, never a streaming playlist.

#### Scenario: Download a Reddit video

- **WHEN** the user right-clicks a Reddit video that offers 480p and 1080p MP4s and picks Download Video
- **THEN** the 1080p MP4 is downloaded

### Requirement: Reddit video item when nothing can be downloaded

When the right-clicked Reddit player offers no downloadable file, the menu SHALL show a disabled "Download Video (not available)" item. When no video is under the cursor, or the page takes longer than 400 ms to answer, the menu SHALL open without any video item.

#### Scenario: Nothing downloadable

- **WHEN** the user right-clicks a Reddit player that only exposes a streaming source
- **THEN** the menu shows "Download Video (not available)" disabled

#### Scenario: Not a video

- **WHEN** the user right-clicks a Reddit comment with no video under the cursor
- **THEN** the menu has no Download Video item

### Requirement: Reddit "Get the app" sheet removal

On every page load whose address is on reddit.com or a subdomain, in any service, the app SHALL remove Reddit's "Get the Reddit App" sheet whenever it appears, however late, and SHALL restore the page's scrolling that the sheet locked. Pages on other sites SHALL be left untouched.

#### Scenario: Sheet appears after browsing

- **WHEN** Reddit shows its app-promotion sheet half a minute after a page loads
- **THEN** the sheet is removed and the page can still be scrolled
