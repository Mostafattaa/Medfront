# Reset Password OTP Flow Bugfix Design

## Overview

The reset password flow is completely broken due to a frontend/backend contract mismatch. The frontend (`ResetPasswordPage.jsx`) reads a `?token` query param and sends `{ token, password }`, but the backend expects `{ email, otp, newPassword }`. Additionally, `ForgotPasswordPage.jsx` never navigates to the reset page — it just toggles a "Check Your Inbox" state. The fix involves two targeted changes: (1) navigate from `ForgotPasswordPage` to `/reset-password` with email in router state, and (2) rewrite `ResetPasswordPage` to read email from router state, show an OTP field, and send the correct payload. `auth.api.js` requires no changes.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the broken flow — a user attempts to reset their password, causing either a missing navigation to `ResetPasswordPage` or a malformed API call with `{ token, password }` instead of `{ email, otp, newPassword }`
- **Property (P)**: The desired behavior — the full OTP-based reset flow completes successfully, navigating the user to `/login` after a successful password reset
- **Preservation**: Existing behaviors that must remain unchanged — forgot-password API call, error display, password mismatch validation, "Back to Login" navigation
- **`forgotPassword`**: The API function in `auth.api.js` that calls `POST /api/user/forgot-password` with `{ email }`
- **`resetPassword`**: The API function in `auth.api.js` that calls `POST /api/user/reset-password` with whatever data is passed — already correct, no change needed
- **Router State**: React Router's `location.state` mechanism used to pass data between routes without exposing it in the URL
- **OTP**: One-time password sent to the user's email by the backend after calling `POST /api/user/forgot-password`

## Bug Details

### Bug Condition

The bug manifests in two interconnected failure points:

1. `ForgotPasswordPage` calls the forgot-password API successfully but then sets `sent = true` and renders a static "Check Your Inbox" screen — it never navigates to `/reset-password` and never passes the email forward.
2. `ResetPasswordPage` reads `params.get("token")` from the URL (which will always be `null` in the OTP flow), presents no OTP field, and sends `{ token, password }` to the backend — a payload the backend rejects entirely.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type { page: string, action: string, formData: object }
  OUTPUT: boolean

  IF input.page = "ForgotPasswordPage" AND input.action = "submitEmail"
    RETURN forgotPasswordNavigatesToResetPage(input) = false
  END IF

  IF input.page = "ResetPasswordPage" AND input.action = "submitReset"
    RETURN input.formData CONTAINS "token"
           OR input.formData NOT CONTAINS "otp"
           OR input.formData NOT CONTAINS "newPassword"
           OR emailInRouterState(input) = false
  END IF

  RETURN false
END FUNCTION
```

### Examples

- User submits email on ForgotPasswordPage → API call succeeds → page shows "Check Your Inbox" → user is stuck, never reaches ResetPasswordPage (bug: missing navigation)
- User manually navigates to `/reset-password` → no email in router state → form renders anyway → user submits → `token` is `null` → `{ token: null, password: "..." }` sent to backend → backend rejects with error (bug: wrong payload + no guard)
- User navigates to `/reset-password` via a token-based link (old behavior) → `params.get("token")` returns a value → `{ token, password }` sent → backend still rejects because it expects `{ email, otp, newPassword }` (bug: wrong payload shape)
- User navigates directly to `/reset-password` without going through ForgotPasswordPage → no email in state → should redirect to `/forgot-password` but currently renders the broken form instead (bug: missing guard)

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- `ForgotPasswordPage` MUST continue to call `POST /api/user/forgot-password` with `{ email }` before navigating
- `ForgotPasswordPage` MUST continue to display a toast error when the forgot-password API call fails
- `ResetPasswordPage` MUST continue to show a validation error when passwords do not match, without submitting the form
- `ResetPasswordPage` MUST continue to display the error message returned by the backend when the reset API call fails
- Both pages MUST continue to render the "Back to Login" link that navigates to `/login`

**Scope:**
All behaviors that do NOT involve the post-submission navigation on ForgotPasswordPage or the payload construction on ResetPasswordPage are completely unaffected by this fix. This includes:
- The forgot-password API call itself
- Client-side form validation (required fields, password length, password match)
- Error toast display on API failure
- The Navbar rendering on both pages
- All other auth flows (login, register, verify email)

## Hypothesized Root Cause

Based on code inspection, the root causes are confirmed (not just hypothesized):

1. **Missing Navigation in ForgotPasswordPage**: After `await forgotPassword(data)` succeeds, the code sets `setSent(true)` instead of calling `navigate("/reset-password", { state: { email: data.email } })`. The `useNavigate` hook is not even imported.

2. **Wrong State Source in ResetPasswordPage**: The component uses `useSearchParams()` to read a `?token` query param. The OTP flow never puts a token in the URL — the email must come from `useLocation().state.email` instead.

3. **Missing OTP Field**: `ResetPasswordPage` has no OTP input field in its form, so even if the navigation were fixed, the user would have no way to enter the OTP.

4. **Wrong Payload Shape**: `onSubmit` constructs `{ token, password: data.password }` instead of `{ email, otp: data.otp, newPassword: data.password }`.

5. **Missing Direct-Navigation Guard**: There is no check for the absence of email in router state. A user landing directly on `/reset-password` should be redirected to `/forgot-password`, but currently the broken form renders regardless.

## Correctness Properties

Property 1: Bug Condition - OTP Reset Flow Completes Successfully

_For any_ user interaction where the bug condition holds (user submits email on ForgotPasswordPage OR user submits the reset form on ResetPasswordPage), the fixed code SHALL: navigate from ForgotPasswordPage to `/reset-password` with email in router state after a successful forgot-password API call; and on ResetPasswordPage, send `{ email, otp, newPassword }` to `POST /api/user/reset-password` and navigate to `/login` on success.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5**

Property 2: Preservation - Existing Auth Page Behaviors Unchanged

_For any_ user interaction where the bug condition does NOT hold (form validation errors, API failure responses, "Back to Login" clicks, password mismatch), the fixed code SHALL produce exactly the same behavior as the original code, preserving all existing error handling, validation feedback, and navigation for non-reset-submission interactions.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

## Fix Implementation

### Changes Required

**File 1**: `MedFront/src/pages/auth/ForgotPasswordPage.jsx`

**Specific Changes**:
1. **Add `useNavigate` import**: Import `useNavigate` from `react-router-dom` alongside the existing `Link` import
2. **Initialize navigate**: Add `const navigate = useNavigate();` inside the component
3. **Replace `setSent(true)` with navigation**: After `await forgotPassword(data)` succeeds, call `navigate("/reset-password", { state: { email: data.email } })` instead of `setSent(true)`
4. **Remove dead state**: The `sent` state and the "Check Your Inbox" JSX branch can be removed since navigation replaces that flow

---

**File 2**: `MedFront/src/pages/auth/ResetPasswordPage.jsx`

**Specific Changes**:
1. **Replace `useSearchParams` with `useLocation`**: Import `useLocation` instead of `useSearchParams`; read `const { state } = useLocation()` and extract `const email = state?.email`
2. **Add direct-navigation guard**: At the top of the component (or in a `useEffect`), if `!email`, display an error and redirect to `/forgot-password`
3. **Add OTP field**: Add a new form field for `otp` (text input, required) above the New Password field
4. **Fix payload construction**: Change `{ token, password: data.password }` to `{ email, otp: data.otp, newPassword: data.password }`
5. **Update success message**: The success toast and `/login` navigation are already correct — keep them

---

**File 3**: `MedFront/src/api/auth.api.js`

No changes required. `resetPassword` already passes through whatever data object it receives.

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on unfixed code, then verify the fix works correctly and preserves existing behavior.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm the root cause analysis.

**Test Plan**: Write tests that simulate the forgot-password submission and reset-password form submission, asserting correct navigation and API payload. Run these tests on the UNFIXED code to observe failures.

**Test Cases**:
1. **ForgotPassword Navigation Test**: Submit a valid email on ForgotPasswordPage, assert that `navigate` is called with `("/reset-password", { state: { email } })` — will fail on unfixed code because `navigate` is never called
2. **ResetPassword OTP Field Test**: Render ResetPasswordPage with email in router state, assert that an OTP input field is present in the DOM — will fail on unfixed code because no OTP field exists
3. **ResetPassword Payload Test**: Submit the reset form with `{ otp: "123456", password: "newpass123", confirmPassword: "newpass123" }`, assert that `resetPassword` is called with `{ email, otp: "123456", newPassword: "newpass123" }` — will fail on unfixed code because payload is `{ token: null, password: "newpass123" }`
4. **Direct Navigation Guard Test**: Render ResetPasswordPage without router state, assert redirect to `/forgot-password` — will fail on unfixed code because the form renders regardless

**Expected Counterexamples**:
- `navigate` is never invoked after successful forgot-password submission
- No OTP input field found in ResetPasswordPage DOM
- `resetPassword` called with `{ token: null, password: "..." }` instead of `{ email, otp, newPassword }`

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed code produces the expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := fixedFlow(input)
  ASSERT expectedBehavior(result)
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed code produces the same result as the original code.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT originalBehavior(input) = fixedBehavior(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because it generates many input combinations automatically and catches edge cases that manual tests miss.

**Test Plan**: Observe behavior on UNFIXED code first for validation errors and API failure paths, then write property-based tests capturing that behavior.

**Test Cases**:
1. **Password Mismatch Preservation**: Verify that submitting mismatched passwords still shows a validation error and does NOT call the API — behavior must be identical before and after fix
2. **API Error Display Preservation**: Verify that a failed `resetPassword` API call still shows the backend error message as a toast — behavior must be identical before and after fix
3. **Back to Login Preservation**: Verify that the "Back to Login" link on both pages still navigates to `/login` — behavior must be identical before and after fix
4. **Forgot Password API Call Preservation**: Verify that ForgotPasswordPage still calls `POST /api/user/forgot-password` with `{ email }` — the API call itself must not change

### Unit Tests

- Test that ForgotPasswordPage calls `navigate("/reset-password", { state: { email } })` after successful API response
- Test that ResetPasswordPage redirects to `/forgot-password` when rendered without email in router state
- Test that ResetPasswordPage renders an OTP input field when email is present in router state
- Test that ResetPasswordPage calls `resetPassword({ email, otp, newPassword })` with the correct payload on form submission
- Test that password mismatch still prevents form submission and shows error

### Property-Based Tests

- Generate random valid email strings and verify ForgotPasswordPage always navigates with that exact email in state
- Generate random OTP strings and password strings and verify the payload passed to `resetPassword` always matches `{ email, otp, newPassword }` exactly
- Generate random non-matching password pairs and verify the API is never called (preservation of validation behavior)

### Integration Tests

- Full flow: submit email on ForgotPasswordPage → land on ResetPasswordPage with email in state → submit OTP + new password → navigate to `/login`
- Error flow: submit email → land on ResetPasswordPage → submit with wrong OTP → backend returns error → error toast shown, user stays on page
- Guard flow: navigate directly to `/reset-password` with no state → redirected to `/forgot-password`
