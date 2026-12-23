# service-management Specification

## Purpose

Lets the user build and maintain their workspace: add web apps from presets or by address, edit, remove, enable or disable, reorder, give them custom icons and hide them from the sidebar, with a welcome/home screen to start from.

## Requirements

### Requirement: Welcome and home screen

The app SHALL show a welcome screen whenever no service and no app page is on screen, with a button that opens the add-service dialog, labelled "Add Your First Service" while the workspace is empty and "Add Service" otherwise. The sidebar's Home button SHALL return to this screen and SHALL be highlighted while no service is selected.

#### Scenario: Empty workspace

- **WHEN** the app opens with no services
- **THEN** the welcome screen shows a button labelled "Add Your First Service"
- **AND** clicking it opens the add-service dialog

#### Scenario: Going home

- **WHEN** a service is on screen and the user clicks the sidebar's Home button
- **THEN** the service is hidden and the welcome screen shows with an "Add Service" button
- **AND** the Home button is highlighted

### Requirement: Preset grid

The add-service dialog SHALL offer the presets Gmail, Google Chat, Google Messages, Letterboxd, LinkedIn, Messenger, Notion, Reddit, Slack, Todo, WhatsApp and YouTube, sorted alphabetically ignoring case and accents, followed by a Custom tile. A search box SHALL filter presets by name ignoring case, and when a non-empty search matches nothing the dialog SHALL suggest Custom.

#### Scenario: Filtering presets

- **WHEN** the user types "goo" into the search box
- **THEN** only Google Chat and Google Messages remain, followed by the Custom tile

#### Scenario: Nothing matches

- **WHEN** the search text matches no preset
- **THEN** the dialog says no preset matches and suggests Custom to add it by address

#### Scenario: Slack preset

- **WHEN** the user opens the add-service dialog
- **THEN** a Slack tile with the Slack icon sits between Reddit and Todo
- **AND** confirming it adds a service named "Slack" at https://app.slack.com

### Requirement: Add a service from a preset

Confirm SHALL be enabled only once a preset tile is selected. Confirming SHALL add a service with the preset's name, address and built-in icon.

#### Scenario: Picking a preset

- **WHEN** the user selects the Gmail tile and clicks Confirm
- **THEN** a service named "Gmail" at mail.google.com with the Gmail icon is added to the end of the service list

#### Scenario: Nothing selected

- **WHEN** the dialog is open and no preset is selected
- **THEN** the Confirm button is disabled

### Requirement: Add a custom service by address

The Custom tile SHALL switch the dialog to a form with Icon, Name and URL, carrying any search text into the URL field. Until the user types in Name, the name SHALL be derived from the address as its registrable label, capitalised. "Add service" SHALL be enabled only when name and URL are non-blank, and Back SHALL return to the preset grid without closing the dialog.

#### Scenario: Name derived from the address

- **WHEN** the user opens Custom and types "app.slack.com" into the URL field without touching Name
- **THEN** the Name field reads "Slack"

#### Scenario: Name typed by the user is kept

- **WHEN** the user has typed a name and then edits the URL
- **THEN** the name the user typed is left unchanged

#### Scenario: Back to presets

- **WHEN** the user clicks Back on the custom form
- **THEN** the preset grid is shown again and the dialog stays open

### Requirement: Address normalisation and validation

When a custom service is added or a service is edited, the app SHALL trim the name and address, prefix "https://" to an address without a scheme, and accept only http or https addresses with a host. Any other address SHALL be rejected rather than repaired, with the message "Enter a web address like https://example.com", keeping the dialog open.

#### Scenario: Bare host

- **WHEN** the user adds a custom service with the URL "mail.proton.me"
- **THEN** the service is saved with the address "https://mail.proton.me/"

#### Scenario: Mistyped scheme

- **WHEN** the user enters "htps://x.com" and submits
- **THEN** the service is not saved
- **AND** the URL field shows "Enter a web address like https://example.com"

#### Scenario: Non-web scheme

- **WHEN** the user enters a "file:" address
- **THEN** the service is not saved and the same error is shown

### Requirement: One YouTube service per workspace

The workspace SHALL hold at most one service at youtube.com, www.youtube.com or m.youtube.com; YouTube Music and other hosts SHALL NOT count. Once one exists, the YouTube tile SHALL be dimmed, read "Already added" and not be selectable, and adding or editing a service so it newly points at YouTube SHALL be refused with "YouTube is already in your workspace".

#### Scenario: YouTube preset unavailable

- **WHEN** the workspace already has a YouTube service and the user opens the add-service dialog
- **THEN** the YouTube tile is dimmed, reads "Already added" and cannot be selected

#### Scenario: Custom YouTube refused

- **WHEN** YouTube is already added and the user adds a custom service at "youtube.com"
- **THEN** the form shows "YouTube is already in your workspace" and nothing is added

#### Scenario: YouTube Music allowed

- **WHEN** YouTube is already added and the user adds a custom service at "music.youtube.com"
- **THEN** the service is added

### Requirement: Existing YouTube services stay editable

The app SHALL let the existing YouTube service be edited, and SHALL let a workspace that already holds two YouTube services (for example from an older version) edit both; only a change that makes a service newly point at YouTube SHALL be refused.

#### Scenario: Editing the YouTube service

- **WHEN** the user renames the existing YouTube service
- **THEN** the change is saved

### Requirement: After adding a service

After a service is added the app SHALL close the dialog and show the welcome screen, with the new service last in the sidebar. A new service SHALL start enabled and shown in the sidebar, with Sound and Notifications on and Blur when inactive and Privacy mode off.

#### Scenario: New service appears last

- **WHEN** the user adds a service
- **THEN** the dialog closes, the welcome screen shows, and the new service's tile is last in the sidebar

### Requirement: Edit a service

"Edit service" in the service's context menu SHALL open the dialog titled "Edit service" with its icon, name and address; Save SHALL be enabled only when name and URL are non-blank. Saving SHALL change only the name, address and icon. A changed address SHALL discard the loaded page so the service reloads at the new address; the service on screen SHALL reload there and stay on screen. A retired internal service's address SHALL never change.

#### Scenario: Renaming

- **WHEN** the user changes a service's name and clicks Save
- **THEN** the sidebar tooltip shows the new name and the service's switches are unchanged

#### Scenario: Changing a background service's address

- **WHEN** the user changes the URL of a service that is not on screen and saves
- **THEN** the next time the service is opened it loads the new address

#### Scenario: Changing the on-screen service's address

- **WHEN** the user changes the URL of the service that is on screen and saves
- **THEN** the service reloads at the new address and stays on screen, without having to be selected again

### Requirement: Upload and crop a custom icon

The service form SHALL let the user upload any image as the icon. Picking a file SHALL open a "Crop icon" dialog with a square frame the image always covers; the user SHALL be able to drag it, move it with the arrow keys and zoom from 1x to 4x around the frame's centre. Applying SHALL save a square PNG at most 256 pixels per side, never upscaled; cancelling SHALL keep the previous icon.

#### Scenario: Uploading and cropping

- **WHEN** the user uploads a wide photo, drags it, zooms to 2x and applies
- **THEN** the icon preview shows the square that was inside the frame

#### Scenario: Cancelling the crop

- **WHEN** the user picks a file and then cancels the cropper
- **THEN** the icon shown in the form is what it was before

#### Scenario: Large image

- **WHEN** the cropped area is larger than 256 pixels
- **THEN** the saved icon is 256 by 256 pixels

#### Scenario: Escape in the cropper

- **WHEN** the cropper is open and the user presses Escape
- **THEN** only the cropper closes and the service dialog stays open

### Requirement: Removing a custom icon

When the service has an uploaded icon, the form SHALL offer Remove, which switches to the built-in icon for the service's name or, when there is none, to the name's first letter on the service's colour. The saved icon SHALL stay until the edit is saved, so cancelling restores it.

#### Scenario: Removing the icon of a named preset

- **WHEN** the user removes the uploaded icon of a service named "Messenger"
- **THEN** the preview shows the built-in Messenger icon

#### Scenario: Removing the icon of a custom service

- **WHEN** the user removes the uploaded icon of a service named "Acme"
- **THEN** the preview shows the letter "A" on the service's colour

#### Scenario: Cancel restores the saved icon

- **WHEN** the user removes or replaces the icon and then cancels the dialog
- **THEN** the service keeps its original icon

### Requirement: Unused icon images are deleted

The app SHALL delete an uploaded icon image once nothing uses it: when it is replaced or removed and the edit saved, when the dialog it was uploaded in is cancelled, or when its service is removed. An image another service still uses SHALL be kept. Unused uploaded images SHALL also be deleted at launch.

#### Scenario: Replaced icon

- **WHEN** the user uploads a new icon for a service and saves
- **THEN** the old uploaded image is deleted from disk

#### Scenario: Shared image

- **WHEN** two services use the same uploaded image and one of them is removed
- **THEN** the image is kept for the other service

### Requirement: Sidebar service list

The sidebar SHALL list every service that is not hidden, in workspace order, as icon tiles with the service name as tooltip. The active tile SHALL show a ring and a left-edge marker, and a disabled tile SHALL be faded and greyscale. A tile's accessible name SHALL be the service name plus "disabled" or its unread count. Badges, phone marks and shortcut hints on tiles belong to other capabilities.

#### Scenario: Disabled tile

- **WHEN** a service is disabled
- **THEN** its sidebar tile is faded and greyscale and its accessible name ends with "disabled"

#### Scenario: Active tile

- **WHEN** the user opens a service
- **THEN** its tile shows the active ring and left marker and the Home button is not highlighted

### Requirement: Service context menu

Right-clicking a sidebar tile SHALL open a native menu headed by the service name with: Enabled; Blur when inactive and Privacy mode; a Permissions section (Notifications, Sound, Microphone, Camera); Edit service; Hide service; Reload; Clear data and sign out; Remove service. The Todo service SHALL omit the display and Permissions items. Each checkbox SHALL act on the service's state at click time.

#### Scenario: Menu for a normal service

- **WHEN** the user right-clicks a Gmail tile
- **THEN** the menu shows every item listed above

#### Scenario: Menu for the Todo service

- **WHEN** the user right-clicks the Todo tile
- **THEN** the menu has no Blur when inactive, Privacy mode or Permissions items

#### Scenario: Service removed while the menu is open

- **WHEN** a menu item is clicked for a service that no longer exists
- **THEN** nothing happens

### Requirement: Remove a service

"Remove service" SHALL first ask "Remove <name>?", warning that its saved sign-in goes too. Confirming SHALL remove the service, end its automation and automation settings, delete its cookies, site data and cache and clear its unread count; its saved passcodes SHALL be kept and offered in every service. If it was on screen, the welcome screen SHALL show.

#### Scenario: Removing the active service

- **WHEN** the user confirms removing the service on screen
- **THEN** its tile disappears and the welcome screen shows

#### Scenario: Cancelling removal

- **WHEN** the user cancels the removal prompt
- **THEN** the service is unchanged

### Requirement: Removed services leave no sign-in behind

The app SHALL ensure no cookies or site data of a removed service remain: they are deleted on removal, and at launch any leftover sign-in data of services that no longer exist SHALL be deleted.

#### Scenario: Re-adding starts fresh

- **WHEN** the user removes a service and adds the same preset again
- **THEN** the new service has none of the removed service's cookies or site data

### Requirement: Clear data and sign out

"Clear data and sign out" SHALL ask "Clear <name>'s data?" and, when confirmed, delete the service's cookies, site data and cache and its unread count, keeping the service and its settings. If the service was on screen it SHALL be reopened, now signed out.

#### Scenario: Clearing the active service

- **WHEN** the user confirms clearing the data of the service on screen
- **THEN** the service reloads on screen without its previous sign-in

### Requirement: Reload a service

The context menu's Reload SHALL reload the service's page when it is loaded, and SHALL do nothing for a service whose page is not loaded.

#### Scenario: Reloading a loaded service

- **WHEN** the user chooses Reload on a loaded service
- **THEN** its page reloads in place

### Requirement: Disable a service

Unticking Enabled SHALL disable the service, discarding its page and unread count and ending its Messenger automation. When the service has automation, the app SHALL first ask "Disable <name>?", explaining that all of it stops and will not restart. Disabled services SHALL stay in the sidebar and SHALL NOT be loaded in the background or reopened at launch.

#### Scenario: Disabling without automation

- **WHEN** the user unticks Enabled on a service with no automation
- **THEN** the service is disabled at once and its tile turns faded and greyscale

#### Scenario: Disabling with automation

- **WHEN** the user unticks Enabled on a service with scheduled automation
- **THEN** a confirmation explains the automation will stop
- **AND** the service stays enabled unless the user confirms

### Requirement: Enable a disabled service

Opening a disabled service SHALL show a "Nothing to do here" page saying the service is disabled, with an "Enable <name>" button that enables and opens it. Ticking Enabled in the context menu SHALL also enable the service and open it.

#### Scenario: Enabling from the disabled page

- **WHEN** the user opens a disabled service and clicks "Enable <name>"
- **THEN** the service is enabled and its page loads on screen

#### Scenario: Enabling from the menu

- **WHEN** the user ticks Enabled on a disabled service
- **THEN** the service is enabled and shown

### Requirement: Drag to reorder

The user SHALL be able to reorder the sidebar by holding a tile for 300 ms and dragging it onto another tile, which puts it in that tile's place. A press released without dragging SHALL act as a normal click, and a drop onto itself SHALL change nothing. The new order SHALL be saved.

#### Scenario: Drag to reorder

- **WHEN** the user long-presses the third tile and drops it onto the first
- **THEN** that service becomes first in the sidebar and stays first after a restart

### Requirement: Keyboard reorder

With a sidebar tile focused, Alt+Up and Alt+Down SHALL move the service one place up or down and keep keyboard focus on it, and SHALL do nothing at either end of the list.

#### Scenario: Moving up

- **WHEN** a tile is focused and the user presses Alt+Up
- **THEN** the service moves one place up and its tile keeps focus

#### Scenario: At the top

- **WHEN** the first tile is focused and the user presses Alt+Up
- **THEN** nothing changes

### Requirement: Reordering keeps hidden services

Reordering the sidebar SHALL never drop or move hidden services: each keeps its slot in the workspace order.

#### Scenario: Hidden service keeps its place

- **WHEN** a hidden service sits between two shown ones and the user reorders the shown ones
- **THEN** the hidden service still exists and returns to its slot when unhidden

### Requirement: Hide a service

"Hide service" (offered only while the service is shown) SHALL take it out of the sidebar without disabling it: it keeps running in the background, its unread count stops showing, and the number shortcuts skip it. If it was on screen, the welcome screen SHALL show.

#### Scenario: Hiding the active service

- **WHEN** the user hides the service on screen
- **THEN** its tile disappears and the welcome screen shows

### Requirement: Hidden services list and unhide

Settings → Privacy SHALL list hidden services in a "Hidden services" table with icon, name, a "Disabled" tag when disabled, the host without "www." and an Unhide button, or say "No hidden services. Right-click a service in the sidebar and choose Hide service." when there are none. Unhide SHALL put the service back in the sidebar where it was.

#### Scenario: Unhiding

- **WHEN** the user clicks Unhide for a service in Settings → Privacy
- **THEN** the service reappears in the sidebar at its previous position

#### Scenario: None hidden

- **WHEN** no service is hidden
- **THEN** the table area shows the "No hidden services" message

### Requirement: Retired Note Taker services

A service saved by an older version as a Notion Note Taker SHALL open a "The Note Taker has been retired" page explaining that Todo replaced it and the user's Notion notes are untouched, with a "Remove this service" button that removes it without a further prompt.

#### Scenario: Opening a retired Note Taker

- **WHEN** the user opens a service that was a Notion Note Taker
- **THEN** the retirement notice shows instead of a web page
- **AND** clicking "Remove this service" removes it and shows the welcome screen

### Requirement: Older saved services are carried forward

A service saved by an older version as the built-in Todo or Pomodoro SHALL open the Tasks web app as a normal web service; the untouched name "Pomodoro" SHALL become "Todo", a user-chosen name SHALL be kept, and its Sound, Notifications, Blur, Privacy, Microphone and Camera settings SHALL return to defaults. An old single "Camera & microphone" switch SHALL set both new switches.

#### Scenario: Legacy Pomodoro

- **WHEN** the app loads a workspace with a service of the old Pomodoro type named "Pomodoro"
- **THEN** it shows as a "Todo" service that opens the Tasks web app

#### Scenario: Old media switch

- **WHEN** a stored service had the old combined switch turned on
- **THEN** both its Camera and Microphone switches are on

### Requirement: Only the app can change the service list

The app SHALL change the stored service list (adding, editing, removing, reordering, unhiding, and toggling mute, enabled or notifications) only on a request from its own page. A request from any other page SHALL leave the stored list unchanged and get the current list back.

#### Scenario: Reorder from another page

- **WHEN** a page other than the app asks to reorder the services
- **THEN** the stored order is unchanged and the current list is returned

#### Scenario: Toggle from another page

- **WHEN** a page other than the app asks to toggle a service's mute, enabled or notifications setting
- **THEN** the service's stored setting is unchanged and the current list is returned

#### Scenario: Request from the app

- **WHEN** the app's own page asks to reorder services or toggle a setting
- **THEN** the change is saved and the updated list is returned
