## MODIFIED Requirements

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
