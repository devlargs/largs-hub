# service-sessions Specification

## Purpose

Runs each service as its own signed-in browser: isolated, persistent logins (with the Google account optionally carried between services), a desktop-browser identity sites accept, a navigation policy that keeps the service on its own site and sign-in pages, automatic recovery from failed loads, per-service device and notification permissions, and switching which service is on screen.

## Requirements

### Requirement: Isolated, persistent sessions per service

Each service SHALL browse in its own persistent session, so cookies, site storage and cache are never shared between services and two services for the same website can be signed in to different accounts. A session SHALL survive restarts, the service being unloaded, and the service being disabled and re-enabled. The only sharing SHALL be the Google login described below.

#### Scenario: Two accounts of the same site

- **WHEN** the user adds two Slack services and signs in to a different account in each
- **THEN** each service stays signed in to its own account

#### Scenario: Login survives a restart

- **WHEN** the user signs in to a service and restarts the app
- **THEN** the service opens still signed in

### Requirement: Desktop Chrome identity

Every service page and the popups it opens SHALL present itself to websites as a current desktop Google Chrome for the operating system the app runs on (Windows on Windows, macOS on macOS), consistently in the user-agent string, client-hint headers and what page scripts can read, so sites that reject embedded browsers, such as Google and WhatsApp, work.

#### Scenario: WhatsApp accepts the service

- **WHEN** the user opens a WhatsApp service
- **THEN** WhatsApp Web loads its normal interface rather than an unsupported-browser page

#### Scenario: Platform-appropriate identity

- **WHEN** the app runs on macOS
- **THEN** sites see a macOS browser rather than a Windows one

### Requirement: Google sign-in identity

While a service's or sign-in popup's top-level page is on accounts.google.com, it SHALL present itself as a current desktop Firefox for the same operating system, so Google does not refuse the sign-in as an insecure browser. Frames on that host embedded in another page SHALL keep the Chrome identity, and switching identity SHALL NOT make the page reload repeatedly.

#### Scenario: Signing in to Google

- **WHEN** a signed-out Gmail service goes to Google's sign-in page and the user enters their account
- **THEN** Google accepts the sign-in instead of saying the browser may not be secure

#### Scenario: Redirect onto the sign-in page

- **WHEN** a signed-out Google Chat service is redirected to Google's sign-in page
- **THEN** the sign-in page loads once and works

### Requirement: New services start signed in to Google

When a service is added, the app SHALL copy the Google login (google.com and youtube.com sign-in cookies) into it before its page first loads, from the service the user most recently signed in to Google from while it is still signed in, else from the first other service signed in to Google. This SHALL happen for every new service, whatever website it is for, including custom services unrelated to Google, and whether it was added on this computer or arrived from another computer through cloud sync. With none signed in, or if copying fails, the new service SHALL start signed out.

#### Scenario: Adding Google Chat after Gmail

- **WHEN** the user is signed in to Google in a Gmail service and adds Google Chat
- **THEN** Google Chat opens already signed in to the same Google account

#### Scenario: Latest sign-in wins

- **WHEN** two services are signed in to different Google accounts and the user most recently signed in from the second
- **THEN** a newly added service starts signed in to the second service's account

#### Scenario: Unrelated custom service

- **WHEN** the user is signed in to Google in Gmail and adds a custom service for a site that has nothing to do with Google
- **THEN** the new service also gets the Google login

#### Scenario: Service added on another computer

- **WHEN** the user is signed in to Google in Gmail on this computer and a Google Calendar service added on another computer arrives through cloud sync
- **THEN** Google Calendar first loads here already signed in to this computer's Google account, without passing through Google's sign-in page

#### Scenario: Synced update to an existing service

- **WHEN** cloud sync brings a change to a service that was already on this computer
- **THEN** no Google login is copied into it and it keeps whatever account it had

### Requirement: Sign in with Google reuses the existing account

When a service with no Google login reaches Google's sign-in page, in its own view or a "Sign in with Google" popup, the app SHALL copy the latest Google login into it and reload the sign-in page so Google shows that account. A service with its own Google account SHALL be left alone, and a page that has already left the sign-in page SHALL NOT be sent back.

#### Scenario: Reddit "Continue with Google"

- **WHEN** a Reddit service never signed in to Google opens Google's sign-in while Gmail is signed in
- **THEN** the sign-in reloads showing the Gmail account to continue with

#### Scenario: Service with its own Google account

- **WHEN** a service already signed in to a different Google account opens Google's sign-in
- **THEN** its own account is kept and nothing is copied

### Requirement: Navigation stays on the service and its sign-in pages

A service's page SHALL only navigate in place to http or https pages on the service's own domain (its subdomains or parent domains, ignoring "www.") or an allowlisted sign-in or content domain, or to a blob address made by such a page. Look-alike hosts SHALL be refused. Any other link click, script navigation or non-web scheme SHALL be cancelled, leaving the service where it was.

#### Scenario: Same-site link

- **WHEN** the user clicks a link in a Notion service to another notion.so page
- **THEN** the page opens in the service

#### Scenario: Link to another site

- **WHEN** a page in the service navigates itself to an unrelated website
- **THEN** the navigation is cancelled and the service stays on its current page

#### Scenario: Look-alike domain

- **WHEN** a page in a notion.so service tries to navigate to evilnotion.so
- **THEN** the navigation is refused

### Requirement: Allowlisted sign-in and content domains

The domains any service may show in place SHALL be Google, YouTube, Google APIs and static content, Facebook and its CDN, Messenger, Apple, iCloud, Microsoft, Live, Microsoft Online, Office, Office 365, GitHub, Slack, Discord, Telegram, LinkedIn, Twitter, X, Notion, Reddit, WhatsApp, and only the accounts host of each Google country domain.

#### Scenario: Microsoft sign-in

- **WHEN** a service hands off to login.microsoftonline.com to sign in
- **THEN** the sign-in page opens inside the service

#### Scenario: Google country domain

- **WHEN** a Notion service navigates to www.google.com.ph
- **THEN** the navigation is refused, while accounts.google.com.ph would be allowed

### Requirement: Redirects are checked too

Server redirects of a service's page SHALL be followed only when they land somewhere the service may show, so an open redirect on an allowed domain cannot bounce it onto another site. When the app itself loads the service's saved address, that load SHALL follow http or https redirects anywhere. Redirects inside embedded frames SHALL NOT be restricted.

#### Scenario: Open redirect blocked

- **WHEN** a link inside the service goes through google.com/url to an unrelated site
- **THEN** the redirect is stopped and the service stays put

#### Scenario: Service address that forwards

- **WHEN** a service's saved address redirects to a different domain when first loaded
- **THEN** the service follows the redirect and shows the page

#### Scenario: Google's country sign-in hop

- **WHEN** Google's sign-in redirects through accounts.google.com.ph
- **THEN** the redirect is followed and the sign-in completes

### Requirement: New windows and external links from a service

When a service page opens a new window or tab, the app SHALL open an http or https address the service may show inside the service itself, ignore any other http or https address (the user can open it with "View Link"), hand mailto: and tel: addresses to the system's mail app or dialer, and drop every other scheme. Call popups of call-capable services belong to the call window capability.

#### Scenario: External link clicked

- **WHEN** the user clicks a link to an unrelated website that opens in a new tab
- **THEN** nothing opens and the service stays on its page

#### Scenario: Email link

- **WHEN** the user clicks a mailto: link in a service
- **THEN** the system's default mail app opens

#### Scenario: Dangerous scheme

- **WHEN** a page tries to open a "search-ms:" or "file:" address
- **THEN** nothing is opened

### Requirement: Sign-in popups

A sized popup to accounts.google.com SHALL open as a real popup window titled "Sign in", without a menu bar, owned by the main window and sharing the service's session, so it can report back to its opener and close itself. It SHALL present the service's identity and stay on the service's own and allowlisted pages; windows it opens SHALL go to the system browser if http or https, else be dropped.

#### Scenario: Signing in to Reddit with Google

- **WHEN** the user clicks Reddit's "Sign in with Google" button and picks an account in the popup
- **THEN** the popup closes and Reddit is signed in

#### Scenario: Plain link to a Google account page

- **WHEN** the user clicks Gmail's link to manage the Google account
- **THEN** the page opens inside the service rather than in a popup

### Requirement: Failed loads are retried

When a service's main page fails to load, other than through a deliberately cancelled or blocked navigation, the app SHALL retry it automatically after 2, 5, 15, 30 and 60 seconds and then stop. Failures of embedded frames SHALL NOT trigger retries.

#### Scenario: Network down at launch

- **WHEN** the app starts before the network is up and a service's page fails to load
- **THEN** the service loads by itself once a retry succeeds, without the user pressing Reload

### Requirement: Showing a broken service loads it again

Bringing a service on screen SHALL load its page again when the last load failed or a load has been under way for 20 seconds or more, starting a fresh round of automatic retries. A navigation that became a download SHALL NOT count as a stuck load, so showing the service never downloads the file again.

#### Scenario: Retries exhausted

- **WHEN** all five automatic retries have failed and the user then opens the service
- **THEN** the page is loaded again

#### Scenario: Download link

- **WHEN** a link in the service started a download and the user later switches back to the service
- **THEN** the file is not downloaded a second time

### Requirement: Notification permission follows the Notifications switch

A service page SHALL hold the browser notification permission only while the service's Notifications switch is on (the default), and turning it off SHALL take effect immediately so the page's notifications are not shown.

#### Scenario: Notifications turned off

- **WHEN** the user unticks Notifications for a service
- **THEN** that service's web notifications stop appearing

### Requirement: Camera and microphone switch defaults

Each service SHALL have separate Camera and Microphone switches, both on by default for services on Messenger or Facebook, WhatsApp, Slack, Discord, Telegram, Gmail or Google Chat, and off by default for every other service, including custom ones. Once the user flips a switch, its value SHALL be kept.

#### Scenario: Custom service default

- **WHEN** the user adds a custom service at an ordinary website and it asks for the camera
- **THEN** the request is refused until the user turns the service's Camera switch on

#### Scenario: Call service default

- **WHEN** the user adds a WhatsApp service
- **THEN** its Camera and Microphone switches are on

### Requirement: Camera and microphone requests

A camera or microphone request SHALL be granted only when every requested device's switch is on and it comes from the service's own domain or its call domains (Messenger also facebook.com, Gmail and Google Chat also meet.google.com); sign-in pages, allowlisted domains and third-party frames SHALL be refused. A request naming no device SHALL need either switch on. Switch changes SHALL apply to the next request.

#### Scenario: Microphone only

- **WHEN** a Messenger service has Microphone on and Camera off and a call asks for both
- **THEN** the request is refused
- **AND** a request for the microphone alone is granted

#### Scenario: Embedded frame refused

- **WHEN** a third-party iframe inside a WhatsApp service asks for the microphone
- **THEN** the request is refused even though WhatsApp's Microphone switch is on

#### Scenario: Call already running

- **WHEN** the user turns Microphone off during a call
- **THEN** the running call keeps its microphone and the next request is refused

### Requirement: Other browser permissions are denied

Service pages SHALL be allowed full screen and writing to the clipboard, and SHALL be denied every other browser permission, such as location or reading the clipboard, without a prompt. Requests from a service that no longer exists SHALL be denied.

#### Scenario: Location request

- **WHEN** a service page asks for the user's location
- **THEN** the request is denied

#### Scenario: Copy button

- **WHEN** the user clicks a page's copy button
- **THEN** the text is written to the clipboard

### Requirement: Only the active service is on screen

At most one service page SHALL be visible at a time, filling the area right of the sidebar and below the title bar; other loaded services SHALL keep running hidden. Clicking a tile SHALL show that service, loading it the first time it is opened; a disabled or retired service SHALL show its in-app page with no web page over it.

#### Scenario: Switching services

- **WHEN** Gmail is on screen and the user clicks the WhatsApp tile
- **THEN** WhatsApp is shown and Gmail is hidden but stays loaded

#### Scenario: Opening a disabled service

- **WHEN** the user clicks a disabled service's tile
- **THEN** the disabled-service page shows and no web page covers it

### Requirement: Keyboard focus follows the service on screen

When the window regains focus, keyboard input SHALL go to the service on screen; when no service is on screen, keyboard input SHALL go to the app itself.

#### Scenario: Returning to the app

- **WHEN** the user switches to another application and back
- **THEN** typing goes straight into the service on screen

### Requirement: Loading services at launch

With "Wake services automatically" on (the default), the app SHALL load every enabled service in the background at launch, so unread counts arrive and each is ready when opened; with it off, a service SHALL load only when first opened. Disabled and retired services SHALL never load in the background.

#### Scenario: Wake services off

- **WHEN** "Wake services automatically" is off and the app starts
- **THEN** no service page loads until the user opens it

### Requirement: Reopen the last service at launch

The app SHALL remember the last service the user opened and reopen it at launch if it still exists, is enabled and is not hidden; otherwise it SHALL open on the welcome screen.

#### Scenario: Last service removed

- **WHEN** the last opened service was removed or disabled before the restart
- **THEN** the app opens on the welcome screen

#### Scenario: Last service still there

- **WHEN** the user restarts the app with Gmail on screen
- **THEN** the app opens with Gmail on screen
