# MedBridge Frontend — Implementation Tasks

---

## Phase 1: Project Setup & Infrastructure

- [x] 1. Initialize project
  - [ ] 1.1 Scaffold Vite + React: `npm create vite@latest medfront -- --template react`
  - [ ] 1.2 Install all dependencies: react-router-dom@6, zustand, @tanstack/react-query, axios, react-hook-form, react-icons, react-hot-toast, leaflet, react-leaflet, recharts, react-dropzone, firebase, @material-tailwind/react
  - [ ] 1.3 Install Tailwind CSS: `npm install -D tailwindcss postcss autoprefixer && npx tailwindcss init -p`
  - [ ] 1.4 Configure `tailwind.config.js` with `withMT` wrapper, content paths `./src/**/*.{js,jsx}`, custom colors: `primary: #e53935`, `secondary: #1e88e5`, `plasma: #7b1fa2`, fontFamily: `sans: ["Montserrat", "sans-serif"]`
  - [ ] 1.5 Configure `vite.config.js` with `@` alias pointing to `src/`
  - [ ] 1.6 Add Montserrat Google Fonts `@import` at top of `src/index.css`: `@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap');`
  - [ ] 1.6 Copy `.env` file (already configured with all VITE_ vars including Firebase + VAPID)
  - [ ] 1.7 Create folder structure: `src/api`, `src/components/layout`, `src/components/cards`, `src/components/shared`, `src/pages/auth`, `src/pages/user`, `src/pages/hospital`, `src/pages/admin`, `src/pages/blockchain`, `src/hooks`, `src/store`, `src/utils`, `src/router`
  - [ ] 1.8 Create `public/firebase-messaging-sw.js` — FCM service worker for background push notifications

- [x] 2. API Client (`src/api/client.js`)
  - [x] 2.1 Create Axios instance with `baseURL: import.meta.env.VITE_API_BASE_URL`
  - [x] 2.2 Request interceptor: read `accessToken` from authStore, attach `Authorization: Bearer <token>`
  - [x] 2.3 Response interceptor: on 401, call `POST /api/user/refresh-token`, update store, retry original request; on second 401 clear store and redirect to `/login`

- [ ] 3. API Modules
  - [x] 3.1 `auth.api.js` — `loginUser(email,pass)` → `POST /api/user/login`, `loginHospital(email,pass)` → `POST /api/hospital/login`, `registerUser(data)` → `POST /api/user/register`, `registerHospital(data)` → `POST /api/hospital/register`, `verifyEmail(otp)` → `POST /api/user/verify-email`, `refreshToken(token)` → `POST /api/user/refresh-token`, `forgotPassword(email)` → `POST /api/user/forgot-password`, `resetPassword(token,pass)` → `POST /api/user/reset-password`, `logoutUser()` → `POST /api/user/logout`, `logoutHospital()` → `POST /api/hospital/logout`
  - [x] 3.2 `user.api.js` — `getProfile()` → `GET /api/user/me`, `updateProfile(data)` → `PUT /api/user/profile`, `uploadAvatar(file)` → `POST /api/user/upload-avatar`, `updateFcmToken(token)` → `PATCH /api/user/update-fcm-token`, `getDashboard()` → `GET /api/user/dashboard`, `makeRequest(data)` → `POST /api/user/make-request`, `makeReceiveRequest(data)` → `POST /api/user/receive-request`, `getMyRequests(type)` → `GET /api/user/my-requests?type=`, `cancelRequest(type,id)` → `PATCH /api/user/requests/:type/:id/cancel`, `respondToDonation(id,response)` → `PATCH /api/user/requests/donation/:id/respond`, `getDonationHistory()` → `GET /api/user/donation-history`, `bookAppointment(data)` → `POST /api/user/book-appointment`, `getAppointments()` → `GET /api/user/appointments`, `cancelAppointment(id)` → `PATCH /api/user/appointments/:id/cancel`, `getMedicalRecord()` → `GET /api/user/medical-record`, `saveMedicalRecord(data)` → `POST /api/user/medical-record`, `getEligibility()` → `GET /api/user/eligibility`, `getCompatibility()` → `GET /api/user/compatibility`, `getNotifications()` → `GET /api/user/notifications`, `markNotifRead(id)` → `PATCH /api/user/notifications/:id/read`, `markAllNotifsRead()` → `PATCH /api/user/notifications/read-all`, `uploadReport(file)` → `POST /api/user/upload-report`, `getReports()` → `GET /api/user/reports`, `deleteReport(id)` → `DELETE /api/user/reports/:id`
  - [x] 3.3 `hospital.api.js` — `getHospitalProfile()` → `GET /api/hospital/me`, `updateHospitalProfile(data)` → `PUT /api/hospital/profile`, `getHospitalDashboard()` → `GET /api/hospital/dashboard-stats`, `getRequests(type)` → `GET /api/hospital/requests`, `getRequestById(type,id)` → `GET /api/hospital/requests/:type/:id`, `reviewRequest(type,id,decision)` → `PATCH /api/hospital/review-request/:type/:id`, `getMatchedDonors(params)` → `GET /api/hospital/matched-donors`, `assignDonor(type,id,donorId)` → `PATCH /api/hospital/requests/:type/:id/assign-donor`, `setUserAvailability(userId,isAvailable)` → `PATCH /api/hospital/users/:userId/availability`, `scheduleAppointment(data)` → `POST /api/hospital/schedule`, `completeAppointment(id)` → `PATCH /api/hospital/appointments/:id/complete`, `rescheduleAppointment(id,date)` → `PATCH /api/hospital/appointments/:id/reschedule`, `getDonationHistory()` → `GET /api/hospital/donations/history`, `addInventory(data)` → `POST /api/hospital/inventory`, `getInventory()` → `GET /api/hospital/inventory`, `updateInventory(id,data)` → `PATCH /api/hospital/inventory/:id`, `generateInventoryReport()` → `GET /api/hospital/inventory-report`, `sendAlert(data)` → `POST /api/hospital/send-alert`, `getHospitalNotifications()` → `GET /api/hospital/notifications`, `markHospitalNotifRead(id)` → `PATCH /api/hospital/notifications/:id/read`
  - [x] 3.4 `admin.api.js` — `getAllUsers()` → `GET /api/admin/users`, `deleteUser(id)` → `DELETE /api/admin/users/:id`, `toggleUserBan(id)` → `PATCH /api/admin/users/:id/ban`, `getAllHospitals()` → `GET /api/admin/hospitals`, `deleteHospital(id)` → `DELETE /api/admin/hospitals/:id`, `verifyHospital(id)` → `PATCH /api/admin/hospitals/:id/verify`, `getAllDonationRequests()` → `GET /api/admin/donation-requests`, `updateDonationRequest(id,data)` → `PATCH /api/admin/donation-requests/:id`, `getAllReceiveRequests()` → `GET /api/admin/receive-requests`, `getAllAlerts()` → `GET /api/admin/alerts`, `getAllAppointments()` → `GET /api/admin/appointments`, `getDashboardStats()` → `GET /api/admin/stats`
  - [x] 3.5 `blockchain.api.js` — `getChain()` → `GET /api/blockchain/chain`, `verifyChain()` → `GET /api/blockchain/verify`, `getBlockByHash(hash)` → `GET /api/blockchain/block/:hash`
  - [x] 3.6 `chatbot.api.js` — `analyzeMessage(message)` → `POST /api/chatbot/analyze`

- [ ] 4. State Management
  - [x] 4.1 `authStore.js` — Zustand store: `{ accessToken, refreshToken, user, role }`, actions: `setAuth(data)`, `clearAuth()`, persisted to localStorage via `zustand/middleware/persist`
  - [x] 4.2 `notificationStore.js` — Zustand store: `{ notifications, unreadCount }`, actions: `setNotifications(list)`, `markRead(id)`, `markAllRead()`

- [ ] 5. Router & Guards (`src/router/index.jsx`)
  - [x] 5.1 Define all routes with `createBrowserRouter` — auth routes (`/`, `/about`, `/login`, `/register`, `/register/hospital`, `/verify-email`, `/forgot-password`, `/reset-password`), user routes, hospital routes, admin routes, blockchain routes
  - [x] 5.2 `ProtectedRoute.jsx` — if no `accessToken` in authStore redirect to `/login`
  - [x] 5.3 `RoleGuard.jsx` — accepts `allowedRoles[]`, redirects to role dashboard if mismatch
  - [x] 5.4 `GuestRoute.jsx` — if authenticated redirect to role dashboard

- [ ] 6. Firebase (`src/firebase.js`)
  - [x] 6.1 `initializeApp` with all `VITE_FIREBASE_*` env vars
  - [x] 6.2 `requestFCMToken()` — request notification permission, get token via `getToken(messaging, { vapidKey })`, return token string
  - [x] 6.3 `onForegroundMessage(cb)` — `onMessage(messaging, cb)` wrapper for foreground push display
  - [x] 6.4 `public/firebase-messaging-sw.js` — background message handler using `importScripts` Firebase compat CDN


---

## Phase 2: Shared Components

- [ ] 7. Layout Components
  - [x] 7.1 `Navbar.jsx` — logo (MedBridge + blood drop icon), nav links based on role, notification bell with unread badge (from notificationStore), user avatar dropdown (profile / logout), responsive hamburger for mobile
  - [x] 7.2 `Sidebar.jsx` — role-based nav links with React Icons: User links (Dashboard, Requests, Appointments, Medical Record, Eligibility, Reports, Chatbot), Hospital links (Dashboard, Requests, Donors, Appointments, Inventory, Alerts), Admin links (Dashboard, Users, Hospitals, Requests, Alerts)
  - [x] 7.3 `AppLayout.jsx` — wraps authenticated pages: `<Navbar /> + <Sidebar /> + <main>{children}</main>`
  - [ ] 7.4 `AuthLayout.jsx` — centered card layout for auth pages, MedBridge logo top center, red accent

- [ ] 8. Shared Components
  - [x] 8.1 `BloodTypeBadge.jsx` — colored pill badge per blood type (O- dark red, AB+ deep blue, etc.), accepts `type` prop
  - [x] 8.2 `DonationTypeBadge.jsx` — "🩸 Blood" (red pill) or "🧬 Plasma" (purple #7b1fa2 pill), accepts `type` prop
  - [x] 8.3 `StatusBadge.jsx` — colored badge: Pending=yellow, Matched=blue, Approved=green, Completed=teal, Cancelled=gray, Rejected=red, Active=red, Resolved=green
  - [x] 8.3 `MapPicker.jsx` — Leaflet map with draggable marker, reverse geocode address display, returns `{ coordinates: [lng, lat], address }` via `onChange`
  - [x] 8.4 `MapDisplay.jsx` — read-only Leaflet map showing a single GeoJSON point with popup
  - [x] 8.5 `LoadingSpinner.jsx` — centered spinner using Material Tailwind Spinner, full-page and inline variants
  - [x] 8.6 `EmptyState.jsx` — icon + title + subtitle for empty lists, accepts `icon`, `title`, `message` props
  - [x] 8.7 `ConfirmDialog.jsx` — Material Tailwind Dialog for destructive actions (delete/ban/cancel), accepts `open`, `onConfirm`, `onCancel`, `message` props

- [ ] 9. Card Components
  - [x] 9.1 `RequestCard.jsx` — displays donation/receive request: blood type badge, status badge, date, location, action buttons (cancel / respond)
  - [x] 9.2 `NotificationCard.jsx` — notification item: objective text, timestamp, isRead indicator, mark-read on click
  - [x] 9.3 `InventoryCard.jsx` — blood type, available bags vs required bags, progress bar, last updated

---

## Phase 3: Auth Pages

- [ ] 10. Landing Page (`/`) — `LandingPage.jsx`
  - [ ] 10.1 Hero section: dark #1a1a2e background with red glow, Montserrat 800 headline "Every Drop / Counts.", subtitle, "Donate Now" + "Find Blood" CTA buttons, right-side blood drop network illustration, scroll indicator arrow
  - [ ] 10.2 Live stats bar: 4 animated count-up counters — Donors, Hospitals, Donations, Blockchain Verified
  - [ ] 10.3 "Two Ways to Save a Life" section: Blood Donation card (red theme, 56-day interval, age/weight facts) + Plasma Donation card (purple theme, 7-day interval, up to 800ml, 24/year facts) — side by side with hover lift
  - [ ] 10.4 "How It Works" 4-step horizontal timeline: Register → Medical Record → Donate/Request → Hospital Matches
  - [ ] 10.5 Blockchain transparency section: dark background, heading "Every Donation. Permanently Recorded.", blockchain blocks visual with event type labels
  - [ ] 10.6 Blood + Plasma compatibility quick-reference: tabbed 8×8 blood matrix + 4×4 plasma ABO table, color-coded cells
  - [ ] 10.7 Testimonials section: 3 cards with quote, name, Egyptian city, blood type badge
  - [ ] 10.8 Red gradient CTA banner: "Ready to Save a Life?" + Register Donor + Register Hospital buttons
  - [ ] 10.9 Footer: logo, nav columns, "Made in Egypt 🇪🇬" note

- [ ] 10b. About Us Page (`/about`) — `AboutPage.jsx`
  - [ ] 10b.1 Hero: "Built to Save Lives in Egypt" heading, mission statement, decorative red+purple shapes
  - [ ] 10b.2 Mission card (red border) + Vision card (blue border)
  - [ ] 10b.3 Problem stats: 1.5M+ units needed annually, 40% unmatched requests, 56-day interval tracked automatically
  - [ ] 10b.4 "What Makes Us Different" 4-feature grid: Blockchain Verified, Smart Geo Matching, Dual Donation (Blood + Plasma), Push Alerts
  - [ ] 10b.5 Platform values: Transparency | Safety | Community
  - [ ] 10b.6 Red gradient CTA banner (same as landing)

- [ ] 11. Login Page (`/login`) — `LoginPage.jsx`
  - [ ] 11.1 Tab toggle: "Donor / User" vs "Hospital" — switches between `loginUser` and `loginHospital` API calls
  - [ ] 11.2 Form: email + password fields using React Hook Form
  - [ ] 11.3 On success: store tokens in authStore, call `requestFCMToken()` then `updateFcmToken()`, redirect to role dashboard
  - [ ] 11.4 Show error toast for wrong credentials, unverified email (403), unverified hospital (403)
  - [ ] 11.5 Links: "Forgot password?" → `/forgot-password`, "Register" → `/register`

- [ ] 12. User Register Page (`/register`) — `RegisterPage.jsx`
  - [ ] 12.1 Form: firstName, lastName, email, password, confirmPassword, phone (Egyptian format 01x — 11 digits)
  - [ ] 12.2 Password rules display: 8+ chars, uppercase, lowercase, number, special character
  - [ ] 12.3 Call `registerUser(data)` → on success redirect to `/verify-email`

- [ ] 13. Hospital Register Page (`/register/hospital`) — `HospitalRegisterPage.jsx`
  - [ ] 13.1 Form: name, email, password, address, phone, hasBloodBank (Yes/No toggle)
  - [ ] 13.2 `MapPicker` component for hospital location (GeoJSON coordinates)
  - [ ] 13.3 Call `registerHospital(data)` → on success show "Pending admin verification" info card

- [ ] 14. Verify Email Page (`/verify-email`) — `VerifyEmailPage.jsx`
  - [ ] 14.1 6-digit OTP input (6 separate inputs, auto-focus next on input)
  - [ ] 14.2 Call `verifyEmail(otp)` → on success redirect to `/login` with success toast
  - [ ] 14.3 Countdown timer (10 min), resend option after expiry

- [ ] 15. Forgot Password Page (`/forgot-password`) — `ForgotPasswordPage.jsx`
  - [ ] 15.1 Email input form, call `forgotPassword(email)`
  - [ ] 15.2 Show "Check your email" confirmation card after submit

- [ ] 16. Reset Password Page (`/reset-password`) — `ResetPasswordPage.jsx`
  - [ ] 16.1 Read `token` from URL query param
  - [ ] 16.2 New password + confirm password form
  - [ ] 16.3 Call `resetPassword(token, password)` → redirect to `/login`

---

## Phase 4: User Pages

- [-] 17. User Dashboard (`/dashboard`) — `UserDashboard.jsx`
  - [ ] 17.1 Call `getDashboard()` → display stat cards: total donations, pending requests, upcoming appointments, eligibility status
  - [ ] 17.2 Quick action buttons: "Donate Blood", "Request Blood", "Book Appointment"
  - [ ] 17.3 Recent notifications list (last 5)
  - [ ] 17.4 Eligibility status banner: green (eligible) or red (not eligible + reason + next eligible date)

- [-] 18. Profile Page (`/profile`) — `ProfilePage.jsx`
  - [ ] 18.1 Display: avatar, name, email, phone, location, isAvailable toggle
  - [ ] 18.2 Avatar upload via react-dropzone → `uploadAvatar(file)` → `POST /api/user/upload-avatar`
  - [ ] 18.3 Edit form: firstName, lastName, phone, address, location (MapPicker), gender, age
  - [ ] 18.4 isAvailable toggle → `updateProfile({ isAvailable })` (donor availability for matching)

- [-] 19. Medical Record Page (`/medical-record`) — `MedicalRecordPage.jsx`
  - [ ] 19.1 Call `getMedicalRecord()` on load — if exists show filled form, else show empty create form
  - [ ] 19.2 Form fields: dateOfBirth, gender, weight (kg), height (cm), bloodType (dropdown 8 types), hemoglobin, proteinLevel, bloodPressureSystolic, bloodPressureDiastolic, pulse, temperature, chronicDiseases (textarea), lastBloodDonationDate, lastPlasmaDonationDate
  - [ ] 19.3 Submit → `saveMedicalRecord(data)` (`POST` or `PUT`) → show updated eligibility result
  - [ ] 19.4 Read-only section: auto-calculated eligibility fields (bloodEligible, plasmaEligible, reasons, next dates)

- [-] 20. Eligibility Page (`/eligibility`) — `EligibilityPage.jsx`
  - [ ] 20.1 Call `getEligibility()` → display two cards: Blood Eligibility + Plasma Eligibility
  - [ ] 20.2 Each card: eligible badge, reason if not eligible, next eligible date countdown
  - [ ] 20.3 Plasma card: allowed volume (ml) if eligible
  - [ ] 20.4 Link to update medical record if no record found

- [ ] 21. Compatibility Page (`/compatibility`) — `CompatibilityPage.jsx`
  - [ ] 21.1 Call `getCompatibility()` → display user's blood type prominently
  - [ ] 21.2 "Can donate to" list with BloodTypeBadge components
  - [ ] 21.3 "Can receive from" list with BloodTypeBadge components
  - [ ] 21.4 Full 8×8 blood compatibility matrix table (color-coded: compatible=green, incompatible=red)
  - [ ] 21.5 Plasma compatibility section (ABO only)

- [ ] 22. My Requests Page (`/requests`) — `MyRequestsPage.jsx`
  - [ ] 22.1 Tab toggle: Donation Requests / Receive Requests
  - [ ] 22.2 Call `getMyRequests(type)` → list of `RequestCard` components
  - [ ] 22.3 Cancel button on Pending requests → `cancelRequest(type, id)` with ConfirmDialog
  - [ ] 22.4 Respond button on Matched donation requests → accept/reject modal → `respondToDonation(id, response)`
  - [ ] 22.5 Blockchain tx hash display if available (link to `/blockchain/block/:hash`)

- [ ] 23. Donate Request Page (`/requests/donate`) — `DonateRequestPage.jsx`
  - [ ] 23.1 Form: bloodType (dropdown), date (date picker), isUrgent (toggle), location (MapPicker)
  - [ ] 23.2 Call `makeRequest(data)` → on success redirect to `/requests` with success toast
  - [ ] 23.3 Show eligibility warning if user is not blood-eligible

- [ ] 24. Receive Request Page (`/requests/receive`) — `ReceiveRequestPage.jsx`
  - [ ] 24.1 Form: bloodType, receivedDate, isUrgent toggle (shows "Emergency — nearby donors will be notified" warning), location (MapPicker)
  - [ ] 24.2 Call `makeReceiveRequest(data)` → on success redirect to `/requests`

- [ ] 25. Appointments Page (`/appointments`) — `AppointmentsPage.jsx`
  - [ ] 25.1 Call `getAppointments()` → list of appointment cards: date, notes, status badge, hospital name
  - [ ] 25.2 Cancel button on Scheduled appointments → `cancelAppointment(id)` with ConfirmDialog
  - [ ] 25.3 Book Appointment form: date picker, notes, optional hospitalId → `bookAppointment(data)`

- [ ] 26. Medical Reports Page (`/reports`) — `MedicalReportsPage.jsx`
  - [ ] 26.1 Call `getReports()` → list of report cards: filename, upload date, view/download link, delete button
  - [ ] 26.2 Upload zone via react-dropzone (PDF/PNG/JPG, max 10 MB) → `uploadReport(file)`
  - [ ] 26.3 Delete → `deleteReport(id)` with ConfirmDialog

- [ ] 27. Notifications Page (`/notifications`) — `NotificationsPage.jsx`
  - [ ] 27.1 Call `getNotifications()` → list of `NotificationCard` components
  - [ ] 27.2 "Mark all read" button → `markAllNotifsRead()`
  - [ ] 27.3 Click individual notification → `markNotifRead(id)`, navigate to related entity if applicable
  - [ ] 27.4 Unread count badge synced with notificationStore

- [ ] 28. Chatbot Page (`/chatbot`) — `ChatbotPage.jsx`
  - [ ] 28.1 Chat UI: message bubbles (user right, bot left), input field + send button
  - [ ] 28.2 Send message → `analyzeMessage(text)` → `POST /api/chatbot/analyze` → display response
  - [ ] 28.3 Loading indicator while waiting for response
  - [ ] 28.4 Suggested quick questions: "Am I eligible to donate?", "What is my blood type compatible with?"

---

## Phase 5: Hospital Pages

- [-] 29. Hospital Dashboard (`/hospital/dashboard`) — `HospitalDashboard.jsx`
  - [ ] 29.1 Call `getHospitalDashboard()` → stat cards: pending requests, total donations, active alerts, low inventory count
  - [ ] 29.2 Recharts bar chart: donation requests by status
  - [ ] 29.3 Low inventory warning list (blood types below required)
  - [ ] 29.4 Quick actions: Review Requests, Send Alert, Manage Inventory

- [ ] 30. Hospital Profile (`/hospital/profile`) — `HospitalProfilePage.jsx`
  - [ ] 30.1 Display: name, email, phone, address, hasBloodBank, isVerified badge, location map
  - [ ] 30.2 Edit form with MapPicker for location update → `updateHospitalProfile(data)`

- [ ] 31. Hospital Requests (`/hospital/requests`) — `HospitalRequestsPage.jsx`
  - [ ] 31.1 Tab toggle: Donation / Receive requests
  - [ ] 31.2 Call `getRequests(type)` → table with columns: ID, blood type, user, date, status, actions
  - [ ] 31.3 Filter by status (Pending / Matched / Approved / Completed)
  - [ ] 31.4 Click row → navigate to `/hospital/requests/:type/:id`

- [ ] 32. Request Detail (`/hospital/requests/:type/:id`) — `RequestDetailPage.jsx`
  - [ ] 32.1 Call `getRequestById(type, id)` → full request details, user info, location map
  - [ ] 32.2 Review buttons: Approve / Reject → `reviewRequest(type, id, decision)` with ConfirmDialog
  - [ ] 32.3 Assign donor button (for matched requests) → opens donor selection modal → `assignDonor(type, id, donorId)`
  - [ ] 32.4 Blockchain tx hash display if recorded

- [ ] 33. Matched Donors (`/hospital/matched-donors`) — `MatchedDonorsPage.jsx`
  - [ ] 33.1 Filter form: bloodType dropdown, lat/lng (MapPicker), maxDistanceKm slider
  - [ ] 33.2 Call `getMatchedDonors(params)` → table: donor name, blood type, distance, eligibility status
  - [ ] 33.3 "Set Unavailable" toggle per donor → `setUserAvailability(userId, false)`

- [ ] 34. Hospital Appointments (`/hospital/appointments`) — `HospitalAppointmentsPage.jsx`
  - [ ] 34.1 Call `getAppointments()` via hospital dashboard stats → list of appointments
  - [ ] 34.2 Schedule form: userId, date, notes → `scheduleAppointment(data)`
  - [ ] 34.3 Complete button → `completeAppointment(id)` | Reschedule → `rescheduleAppointment(id, newDate)`

- [ ] 35. Blood Inventory (`/hospital/inventory`) — `InventoryPage.jsx`
  - [ ] 35.1 Call `getInventory()` → grid of `InventoryCard` per blood type
  - [ ] 35.2 Add inventory form: bloodType, availableBags, requiredBags → `addInventory(data)`
  - [ ] 35.3 Edit inline → `updateInventory(id, data)`
  - [ ] 35.4 "Generate Report" button → `generateInventoryReport()` → display JSON report in modal
  - [ ] 35.5 Low stock visual indicator (availableBags < requiredBags → red highlight)

- [ ] 36. Send Alert (`/hospital/alerts`) — `SendAlertPage.jsx`
  - [ ] 36.1 Form: bloodType (optional), requiredBags, radiusKm (default 20), location (MapPicker with address)
  - [ ] 36.2 Call `sendAlert(data)` → show success with notifiedUsers count
  - [ ] 36.3 Map preview showing alert radius circle around selected location

- [ ] 37. Hospital Notifications (`/hospital/notifications`) — `HospitalNotificationsPage.jsx`
  - [ ] 37.1 Call `getHospitalNotifications()` → list of NotificationCard components
  - [ ] 37.2 Mark read → `markHospitalNotifRead(id)`

---

## Phase 6: Admin Pages

- [-] 38. Admin Dashboard (`/admin/dashboard`) — `AdminDashboard.jsx`
  - [ ] 38.1 Call `getDashboardStats()` → stat cards: total users, hospitals, donation requests, receive requests, active alerts
  - [ ] 38.2 Recharts: line chart (requests over time), pie chart (request status distribution)
  - [ ] 38.3 Recent unverified hospitals list with quick-verify button

- [ ] 39. Admin Users (`/admin/users`) — `AdminUsersPage.jsx`
  - [ ] 39.1 Call `getAllUsers()` → searchable/filterable table: userId, name, email, phone, role, isBanned, createdAt
  - [ ] 39.2 Ban/Unban toggle → `toggleUserBan(id)` with ConfirmDialog
  - [ ] 39.3 Delete user → `deleteUser(id)` with ConfirmDialog
  - [ ] 39.4 Search by name/email, filter by isBanned

- [ ] 40. Admin Hospitals (`/admin/hospitals`) — `AdminHospitalsPage.jsx`
  - [ ] 40.1 Call `getAllHospitals()` → table: hospitalId, name, email, address, isVerified badge, hasBloodBank, createdAt
  - [ ] 40.2 Verify button (green) on unverified hospitals → `verifyHospital(id)` with ConfirmDialog
  - [ ] 40.3 Delete hospital → `deleteHospital(id)` with ConfirmDialog
  - [ ] 40.4 Filter by isVerified status

- [ ] 41. Admin Donation Requests (`/admin/donation-requests`) — `AdminDonationRequestsPage.jsx`
  - [ ] 41.1 Call `getAllDonationRequests()` → table: requestId, user, bloodType, date, status, isUrgent, blockchain hash
  - [ ] 41.2 Override status → `updateDonationRequest(id, { status })` via dropdown
  - [ ] 41.3 Filter by status, bloodType, isUrgent

- [ ] 42. Admin Receive Requests (`/admin/receive-requests`) — `AdminReceiveRequestsPage.jsx`
  - [ ] 42.1 Call `getAllReceiveRequests()` → table: receiveId, requester, bloodType, receivedDate, isUrgent, status
  - [ ] 42.2 Filter by status, bloodType, isUrgent

- [ ] 43. Admin Alerts (`/admin/alerts`) — `AdminAlertsPage.jsx`
  - [ ] 43.1 Call `getAllAlerts()` → table: alertId, hospital, bloodType, requiredBags, radiusKm, status, createdAt
  - [ ] 43.2 MapDisplay showing alert location for each row on hover/expand
  - [ ] 43.3 Filter by status (Active / Resolved)

- [ ] 44. Admin Appointments (`/admin/appointments`) — `AdminAppointmentsPage.jsx`
  - [ ] 44.1 Call `getAllAppointments()` → table: appointmentId, user, hospital, date, notes, status
  - [ ] 44.2 Filter by status (Scheduled / Completed / Cancelled)

---

## Phase 7: Blockchain Pages

- [x] 45. Chain Explorer (`/blockchain`) — `ChainExplorerPage.jsx`
  - [ ] 45.1 Call `getChain()` → list of blocks in reverse order (newest first)
  - [ ] 45.2 Each block card: index, hash (truncated), previousHash, timestamp, event type from data
  - [ ] 45.3 Call `verifyChain()` → show chain validity banner (valid=green, invalid=red)
  - [ ] 45.4 Click block → navigate to `/blockchain/block/:hash`

- [ ] 46. Block Detail (`/blockchain/block/:hash`) — `BlockDetailPage.jsx`
  - [ ] 46.1 Call `getBlockByHash(hash)` → full block details
  - [ ] 46.2 Display: index, hash, previousHash, timestamp, nonce, data (JSON pretty-printed)
  - [ ] 46.3 Event type badge: DONATION_REQUEST_CREATED / RECEIVE_REQUEST_CREATED / REQUEST_REVIEWED
  - [ ] 46.4 Link back to chain explorer

---

## Phase 8: Polish & Production

- [x] 47. Push Notifications integration
  - [ ] 47.1 On login success call `requestFCMToken()` → if granted call `updateFcmToken(token)`
  - [ ] 47.2 Foreground messages → `onForegroundMessage` → react-hot-toast notification
  - [ ] 47.3 Background messages handled by `firebase-messaging-sw.js` service worker

- [ ] 48. Global error handling
  - [ ] 48.1 Axios response interceptor shows toast on 400/403/404/500 errors
  - [ ] 48.2 TanStack Query `onError` global handler
  - [ ] 48.3 404 page for unknown routes

- [ ] 49. Responsive design
  - [ ] 49.1 All pages mobile-first (Tailwind `sm:` / `md:` / `lg:` breakpoints)
  - [ ] 49.2 Sidebar collapses to bottom nav on mobile
  - [ ] 49.3 Tables become card lists on small screens

- [ ] 50. RTL / Arabic support — intentionally excluded
  - Keep all UI in English — consistent with backend, medical terminology, and Egyptian medical platform standards
  - Can be added later as an i18n layer (react-i18next) without restructuring the codebase
