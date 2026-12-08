# Spec Delta

## MODIFIED Requirements

### Requirement: Workspace size limit

The app SHALL refuse to push a workspace larger than 900,000 bytes, measured as the UTF-8 encoding of the workspace, and MUST show "Sync error: Your workspace is too large to sync." instead.

#### Scenario: Oversized workspace

- **WHEN** the workspace grows past the size limit
- **THEN** the Sync row shows "Sync error: Your workspace is too large to sync." and the account's copy is not overwritten

#### Scenario: Non-ASCII text counts by its encoded size

- **WHEN** the workspace is under 900,000 characters but over 900,000 bytes in UTF-8 (for example long automation messages in Chinese, Japanese or Thai, or emoji)
- **THEN** the push is refused with "Sync error: Your workspace is too large to sync." rather than being sent and failing with "Couldn't save your workspace to your account."
