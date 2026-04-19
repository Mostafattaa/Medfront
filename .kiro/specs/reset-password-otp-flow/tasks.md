# Implementation Plan

- [ ] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - OTP Reset Flow Broken
  - **CRITICAL**: This test MUST FAIL on unfixed code — failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior — it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples that demonstrate the bug exists
  - **Scoped PBT Approach**: Scope the property to the concrete failing cases for reproducibility
  - Test 1 — ForgotPasswordPage navigation: render ForgotPasswordPage, submit a valid email, assert that `navigate` is called with `("/reset-password", { state: { email } })`. On unfixed code `navigate` is never imported or called — test FAILS
  - Test 2 — ResetPasswordPage OTP field: render ResetPasswordPage with `{ state: { email: "user@example.com" } }` in router state, assert an OTP input field is present in the DOM. On unfixed code no OTP field exists — test FAILS
  - Test 3 — ResetPasswordPage payload: render with email in state, submit `{ otp: "123456", password: "newpass123", confirmPassword: "newpass123" }`, assert `resetPassword` is called with `{ email: "user@example.com", otp: "123456", newPassword: "newpass123" }`. On unfixed code payload is `{ token: null, password: "newpass123" }` — test FAILS
  - Test 4 — Direct navigation guard: render ResetPasswordPage with no router state, assert redirect to `/forgot-password`. On unfixed code the broken form renders regardless — test FAILS
  - Run all four tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests FAIL (this is correct — it proves the bug exists)
  - Document counterexamples found (e.g., "navigate never called", "no OTP field in DOM", "payload shape `{ token: null, password }`", "no redirect on missing state")
  - Mark task complete when tests are written, run, and failures are documented
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [ ] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Existing Auth Page Behaviors Unchanged
  - **IMPORTANT**: Follow observation-first methodology — observe behavior on UNFIXED code first
  - Observe: submitting mismatched passwords on ResetPasswordPage shows a validation error toast and does NOT call `resetPassword`
  - Observe: when `resetPassword` API call throws, the error message from `err.response?.data?.message` is shown as a toast
  - Observe: "Back to Login" link on ForgotPasswordPage navigates to `/login`
  - Observe: "Back to Login" link on ResetPasswordPage navigates to `/login`
  - Observe: ForgotPasswordPage calls `POST /api/user/forgot-password` with `{ email }` on form submit
  - Write property-based tests capturing these observed behaviors:
    - For any pair of non-matching passwords, `resetPassword` is never called and a validation error is shown
    - For any backend error response, the error message is displayed as a toast and the user stays on the page
    - "Back to Login" links on both pages always navigate to `/login`
    - ForgotPasswordPage always calls `forgotPassword` with the submitted email before any navigation
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [-] 3. Fix the reset password OTP flow

  - [x] 3.1 Fix ForgotPasswordPage — add navigation to ResetPasswordPage
    - Add `useNavigate` to the `react-router-dom` import alongside the existing `Link`
    - Add `const navigate = useNavigate();` inside the component
    - Replace `setSent(true)` with `navigate("/reset-password", { state: { email: data.email } })` after the successful `await forgotPassword(data)` call
    - Remove the `sent` state (`useState(false)`) and the entire "Check Your Inbox" JSX branch — navigation replaces that flow
    - _Bug_Condition: isBugCondition({ page: "ForgotPasswordPage", action: "submitEmail" }) — forgotPasswordNavigatesToResetPage returns false_
    - _Expected_Behavior: navigate("/reset-password", { state: { email: data.email } }) is called after successful API response_
    - _Preservation: forgotPassword API call with { email } must still fire before navigation; error toast on failure must remain; "Back to Login" link must remain_
    - _Requirements: 2.1, 3.1, 3.4_

  - [x] 3.2 Fix ResetPasswordPage — replace useSearchParams with useLocation and add guard
    - Replace `useSearchParams` import with `useLocation` from `react-router-dom`
    - Remove `const [params] = useSearchParams();` and add `const { state } = useLocation(); const email = state?.email;`
    - Add a guard at the top of the component: if `!email`, call `toast.error("Session expired. Please try again.")` and `navigate("/forgot-password")` (use `useEffect` or early return with `useNavigate`)
    - _Bug_Condition: isBugCondition({ page: "ResetPasswordPage", action: "submitReset" }) — emailInRouterState returns false_
    - _Expected_Behavior: email is read from useLocation().state?.email; missing email redirects to /forgot-password_
    - _Preservation: password mismatch validation, error toast on API failure, "Back to Login" link, and success navigation to /login must all remain unchanged_
    - _Requirements: 2.2, 2.5, 3.2, 3.3, 3.4_

  - [x] 3.3 Fix ResetPasswordPage — add OTP field and correct payload
    - Add an OTP input field to the form above the New Password field, registered as `otp` with `{ required: "OTP is required" }` and appropriate label/styling consistent with the existing fields
    - Remove `const token = params.get("token");` and the `if (!token)` guard
    - Change the `resetPassword` call from `{ token, password: data.password }` to `{ email, otp: data.otp, newPassword: data.password }`
    - _Bug_Condition: isBugCondition({ page: "ResetPasswordPage", action: "submitReset", formData: { token, password } }) — formData contains "token", missing "otp" and "newPassword"_
    - _Expected_Behavior: resetPassword called with { email, otp: data.otp, newPassword: data.password }_
    - _Preservation: success toast and navigate("/login") on success must remain; error toast on failure must remain_
    - _Requirements: 2.2, 2.3, 2.4, 3.2_

  - [ ] 3.4 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - OTP Reset Flow Completes Successfully
    - **IMPORTANT**: Re-run the SAME tests from task 1 — do NOT write new tests
    - The tests from task 1 encode the expected behavior; when they pass the fix is confirmed
    - Run all four exploration tests from step 1 on the FIXED code
    - **EXPECTED OUTCOME**: All four tests PASS (confirms bug is fixed)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ] 3.5 Verify preservation tests still pass
    - **Property 2: Preservation** - Existing Auth Page Behaviors Unchanged
    - **IMPORTANT**: Re-run the SAME tests from task 2 — do NOT write new tests
    - Run all preservation property tests from step 2 on the FIXED code
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions)
    - Confirm password mismatch validation, error toast, "Back to Login" links, and forgot-password API call all behave identically to unfixed code
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ] 4. Checkpoint — Ensure all tests pass
  - Run the full test suite and confirm all tests pass
  - Manually verify the end-to-end flow: submit email on ForgotPasswordPage → land on ResetPasswordPage with email in state → enter OTP + new password → navigate to `/login`
  - Manually verify the guard: navigate directly to `/reset-password` with no state → redirected to `/forgot-password`
  - Ask the user if any questions arise before closing the spec
