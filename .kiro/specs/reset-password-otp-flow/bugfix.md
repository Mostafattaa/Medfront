# Bugfix Requirements Document

## Introduction

The reset password flow in the MedFront React frontend is broken due to a mismatch between the frontend implementation and the backend API contract. The frontend reads a `?token` query parameter from the URL and sends `{ token, password }` to the backend, but the backend's `POST /api/user/reset-password` endpoint expects `{ email, otp, newPassword }`. Additionally, `ForgotPasswordPage` does not pass the user's email to `ResetPasswordPage`, and `ResetPasswordPage` presents no OTP input field. This causes the password reset flow to fail entirely for all users.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a user submits their email on ForgotPasswordPage THEN the system shows a "Check Your Inbox" message but does NOT navigate to ResetPasswordPage nor pass the email forward

1.2 WHEN a user lands on ResetPasswordPage THEN the system reads `params.get("token")` from the URL query string and presents only New Password and Confirm Password fields, with no OTP input

1.3 WHEN a user submits the reset form on ResetPasswordPage THEN the system sends `{ token, password }` to `POST /api/user/reset-password`, which does not match the backend's expected payload shape `{ email, otp, newPassword }`, causing the request to fail

1.4 WHEN a user navigates directly to `/reset-password` without going through ForgotPasswordPage THEN the system has no mechanism to detect the missing email and proceeds to render the form regardless

### Expected Behavior (Correct)

2.1 WHEN a user successfully submits their email on ForgotPasswordPage THEN the system SHALL navigate to `/reset-password` passing the submitted email via React Router navigation state

2.2 WHEN a user lands on ResetPasswordPage with a valid email in router state THEN the system SHALL display a form containing an OTP field, a New Password field, and a Confirm Password field

2.3 WHEN a user submits the reset form with a valid OTP and matching passwords THEN the system SHALL call `POST /api/user/reset-password` with the payload `{ email, otp, newPassword }` matching the backend contract

2.4 WHEN the reset password API call succeeds THEN the system SHALL display a success toast and navigate the user to `/login`

2.5 WHEN a user lands on ResetPasswordPage without an email in router state (direct navigation) THEN the system SHALL display an error message and redirect the user back to `/forgot-password`

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a user submits a valid email on ForgotPasswordPage THEN the system SHALL CONTINUE TO call `POST /api/user/forgot-password` with `{ email }` and display a confirmation message before navigating

3.2 WHEN the reset password API call fails (e.g. invalid OTP, expired OTP) THEN the system SHALL CONTINUE TO display the error message returned by the backend

3.3 WHEN a user is on ResetPasswordPage and the passwords do not match THEN the system SHALL CONTINUE TO show a validation error without submitting the form

3.4 WHEN a user clicks "Back to Login" on either page THEN the system SHALL CONTINUE TO navigate to `/login`
