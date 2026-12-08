# Spec Delta

## MODIFIED Requirements

### Requirement: Password reset by email

The app SHALL send a password reset email from the Forgot password mode and MUST show "If an account exists for that email, a reset link is on its way." when the request succeeds or fails only because no usable account exists for the email, so the form never reveals which emails have accounts. Every other failure SHALL be shown as an error: a malformed email ("That email doesn't look right."), a network failure ("Can't reach the server. Check your connection."), rate limiting ("Too many attempts. Try again in a few minutes.") and any error the app doesn't recognise ("Something went wrong. Try again.").

#### Scenario: Unknown email

- **WHEN** the user requests a reset for an email that has no account
- **THEN** the form shows "If an account exists for that email, a reset link is on its way."

#### Scenario: Reset while offline

- **WHEN** the user requests a reset with no network connection
- **THEN** the form shows "Can't reach the server. Check your connection."

#### Scenario: Too many reset requests

- **WHEN** the server refuses the reset because of too many requests
- **THEN** the form shows the error "Too many attempts. Try again in a few minutes." and does not say a reset link is on its way

#### Scenario: Unexpected reset failure

- **WHEN** the server refuses the reset with an error the app doesn't recognise
- **THEN** the form shows the error "Something went wrong. Try again."
