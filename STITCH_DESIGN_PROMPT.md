# MedBridge — Google Stitch Design Prompt

## Platform Overview

Design a complete web application called **MedBridge** — an Egyptian blood and plasma donation management platform connecting donors, hospitals, and administrators. The platform is life-critical, so the design must feel trustworthy, modern, and urgent where needed.

---

## Brand Identity & Design System

- **Name:** MedBridge
- **Tagline:** "Bridge the Gap. Save a Life."
- **Font:** Montserrat (Google Fonts) — weights 400, 500, 600, 700, 800
  - Headings: Montserrat 700–800
  - Body: Montserrat 400–500
  - Labels/badges: Montserrat 600
- **Primary color:** #e53935 (blood red) — CTAs, urgent badges, blood donation elements
- **Secondary color:** #1e88e5 (medical blue) — info, links, hospital elements
- **Plasma color:** #7b1fa2 (deep purple) — all plasma-related elements, badges, sections
- **Background:** #f8f9fa (light gray) for pages, #ffffff for cards
- **Success:** #43a047 green
- **Warning:** #fb8c00 orange
- **Danger:** #e53935 red
- **Text primary:** #212121 | **Text secondary:** #757575
- **Style:** Clean Material Design, subtle card shadows (0 2px 8px rgba(0,0,0,0.08)), rounded corners 10–14px, no heavy gradients except hero sections
- **Language:** English only

---

## Layout System

- Left sidebar navigation (260px wide, collapsible)
- Top navbar: logo left, notification bell + avatar dropdown right
- Main content: white cards on #f8f9fa background
- Responsive: desktop sidebar, tablet collapsed, mobile bottom tab bar (5 tabs)

---

## Pages to Design

---

### 1. Landing Page (`/`) — CREATIVE HERO

**Purpose:** Impressive public marketing page — must feel modern, emotional, and trustworthy

**Section 1 — Hero (full viewport height)**
- Dark background: deep charcoal #1a1a2e with subtle red glow effect bottom-left
- Large Montserrat 800 headline split into two lines:
  Line 1: "Every Drop" (white)
  Line 2: "Counts." (blood red #e53935)
- Subtitle: "MedBridge connects blood and plasma donors with hospitals across Egypt — powered by blockchain transparency." (white, 400 weight, max-width 520px)
- Two CTA buttons side by side: "Donate Now" (red filled, white text) + "Find Blood" (white outlined, white text)
- Right side: large abstract 3D-style illustration — a glowing blood drop with network lines connecting to hospital icons (SVG or Lottie animation)
- Scroll indicator arrow at bottom center

**Section 2 — Live Stats Bar**
- White background, full width, 4 stat counters with animated count-up:
  - "12,400+ Registered Donors" (red icon RiGroupLine)
  - "340+ Partner Hospitals" (blue icon RiHospitalLine)
  - "89,000+ Donations Recorded" (red icon RiDropLine)
  - "100% Blockchain Verified" (purple icon RiShieldCheckLine)

**Section 3 — What We Do (Two Donation Types)**
- Section heading: "Two Ways to Save a Life" (centered, Montserrat 700)
- Two large side-by-side cards with hover lift effect:

  LEFT CARD — Blood Donation (red theme):
  - Large blood drop icon (red)
  - Title: "Blood Donation"
  - Body: "Whole blood donation takes 10 minutes and can save up to 3 lives. Donate every 56 days."
  - Key facts row: Age 18–65 | Weight ≥50kg | Every 56 days
  - "Check My Eligibility" button (red outlined)

  RIGHT CARD — Plasma Donation (purple theme):
  - Large plasma bag icon (purple)
  - Title: "Plasma Donation"
  - Body: "Plasma is the liquid part of blood used to treat burns, trauma, and immune disorders. Donate up to 24 times per year."
  - Key facts row: Age ≥18 | Weight ≥50kg | Every 7 days | Up to 800ml
  - "Check My Eligibility" button (purple outlined)

**Section 4 — How It Works**
- Section heading: "How MedBridge Works"
- 4-step horizontal timeline with icons and connecting line:
  1. Register & Verify (RiUserAddLine, blue) — "Create your account and verify your email"
  2. Complete Medical Record (RiHeartPulseLine, red) — "Enter your health data — eligibility is calculated automatically"
  3. Donate or Request (RiDropLine, red/purple) — "Submit a donation offer or request blood/plasma for a patient"
  4. Hospital Matches You (RiHospitalLine, blue) — "A verified hospital reviews, approves, and schedules your appointment"

**Section 5 — Blockchain Transparency**
- Dark section (#1a1a2e background)
- Left: text content
  - Badge: "Powered by Blockchain" (purple pill)
  - Heading: "Every Donation. Permanently Recorded." (white, Montserrat 700)
  - Body: "Every blood and plasma donation request on MedBridge is recorded on an immutable blockchain ledger — ensuring full transparency and trust between donors, hospitals, and patients." (gray text)
  - "View Chain Explorer" button (white outlined)
- Right: visual of blockchain blocks connected by lines, each block showing event type (DONATION_REQUEST_CREATED, REQUEST_REVIEWED) in monospace font, glowing effect

**Section 6 — Blood Compatibility Quick Reference**
- White background
- Heading: "Know Your Blood Type"
- Two tabs: "Blood Compatibility" | "Plasma Compatibility"
- Blood tab: 8×8 grid table — rows = donor, columns = recipient, green cell = compatible ✓, light red = incompatible ✗, blood type headers with colored badges
- Plasma tab: ABO-only 4×4 table (AB, A, B, O), purple accent for compatible cells

**Section 7 — Testimonials**
- Light gray background
- Heading: "Stories That Matter"
- 3 testimonial cards with quote, name, city (Cairo, Alexandria, Giza), avatar placeholder, blood type badge
- Example quotes:
  - "I donated plasma 18 times last year through MedBridge. The process was seamless." — Ahmed K., Cairo
  - "Our hospital found 3 compatible donors within 20 minutes of posting an urgent request." — Dr. Sara M., Alexandria
  - "The blockchain record gave me confidence that my donation actually reached a patient." — Omar T., Giza

**Section 8 — CTA Banner**
- Full-width red gradient background
- Heading: "Ready to Save a Life?" (white, Montserrat 800, large)
- Subtext: "Join thousands of Egyptian donors making a difference every day."
- Two buttons: "Register as Donor" (white filled, red text) + "Register Your Hospital" (white outlined)

**Footer:**
- Dark background #1a1a2e
- Left: MedBridge logo + tagline "Bridge the Gap. Save a Life."
- Middle columns: Platform (Login, Register, About), Donors (How to Donate, Eligibility, Compatibility), Hospitals (Register Hospital, API Docs)
- Right: "Secured by Blockchain" badge + Firebase push notification badge
- Bottom bar: copyright + "Made in Egypt 🇪🇬"

---

### 2. About Us Page (`/about`)

**Purpose:** Build trust, explain the mission, show the platform story

**Section 1 — Hero**
- White background, centered
- Small red pill badge: "Our Story"
- Large heading: "Built to Save Lives in Egypt"
- Subtext: "MedBridge was created to solve Egypt's critical blood shortage problem by connecting willing donors directly with hospitals — transparently, efficiently, and securely."
- Decorative: two abstract shapes (red + purple) in background corners

**Section 2 — Mission & Vision (two cards)**
- Mission card (red left border): "Our Mission — To make blood and plasma donation accessible, transparent, and efficient for every Egyptian."
- Vision card (blue left border): "Our Vision — A future where no Egyptian patient waits more than 24 hours for the blood they need."

**Section 3 — The Problem We Solve**
- 3 stat cards with large numbers:
  - "1.5M+" units of blood needed annually in Egypt
  - "40%" of requests go unmatched without a platform
  - "56 days" minimum wait between blood donations — tracked automatically by MedBridge

**Section 4 — What Makes Us Different**
- 4-feature grid:
  - Blockchain Verified (purple icon) — "Every donation recorded on an immutable ledger"
  - Smart Matching (blue icon) — "Geo-based donor matching within 30km radius"
  - Dual Donation (red+purple icon) — "Both blood AND plasma donation supported"
  - Push Alerts (orange icon) — "Emergency alerts notify nearby donors instantly"

**Section 5 — Platform Values**
- 3 value cards: Transparency | Safety | Community
- Each with icon, title, 2-line description

**Section 6 — CTA**
- Same red gradient CTA banner as landing page

---

### 3. Login Page (`/login`)

**Layout:** Split screen — left: branding panel (dark #1a1a2e, MedBridge logo, tagline, blood drop illustration), right: login form (white)

**Form elements:**
- Tab switcher: "Donor Login" | "Hospital Login" (red underline active)
- Email input (with RiMailLine icon)
- Password input with show/hide toggle (RiLockLine icon)
- "Forgot password?" link right-aligned (red)
- Login button (full width, red, Montserrat 600)
- Divider: "— or —"
- "Don't have an account? Register" link
- Error state: red border + error message

---

### 4. User Registration Page (`/register`)

**Layout:** Split screen — left: branding panel, right: form

**Form:**
- Two-column: First Name | Last Name
- Email (RiMailLine)
- Phone (RiPhoneLine, placeholder: 01xxxxxxxxx)
- Password with strength bar (weak=red, medium=orange, strong=green)
- Confirm password
- Password rules checklist (5 items, turn green as met)
- Register button (red, full width)
- "Already have an account? Login" link

---

### 5. Hospital Registration Page (`/register/hospital`)

**Layout:** Two-column — form left (60%), map right (40%)

**Form:**
- Hospital name, email, password, phone
- Address text field
- "Has Blood Bank?" toggle (Yes=green, No=gray)
- Interactive Leaflet map — click to place pin, address auto-fills
- Register button
- Info banner (blue): "Your account will be reviewed by an admin before activation"

---

### 6. Email Verification Page (`/verify-email`)

**Layout:** Centered card on light gray

**Elements:**
- Large animated envelope icon (red)
- Heading: "Check Your Email"
- Subtitle: "We sent a 6-digit verification code to your email address"
- 6 OTP input boxes (48px each, centered, auto-focus)
- Verify button (red, full width)
- Countdown: "Resend code in 08:42" (gray)
- Resend link (red, enabled after countdown)

---

### 7. Forgot Password (`/forgot-password`) & Reset Password (`/reset-password`)

**Layout:** Centered minimal card

**Forgot:** Lock icon, email input, "Send Reset Link" button, success state with envelope icon
**Reset:** New password + confirm, strength bar, "Reset Password" button

---

### 8. User Dashboard (`/dashboard`)

**Layout:** AppLayout (sidebar + navbar)

**Elements:**
- Welcome banner: "Welcome back, [Name]" + blood type badge (colored) + plasma eligibility mini-badge
- 4 stat cards: Total Blood Donations (red) | Total Plasma Donations (purple) | Pending Requests (orange) | Next Appointment (blue)
- Dual eligibility banner:
  - Blood: green "Eligible to Donate Blood" OR red "Not Eligible — [reason]"
  - Plasma: purple "Eligible to Donate Plasma — up to [X]ml" OR gray "Not Eligible — [reason]"
- Quick actions: "Donate Blood" (red) | "Donate Plasma" (purple) | "Request Blood" (blue) | "Book Appointment" (green)
- Recent notifications (last 5 items)

---

### 9. Profile Page (`/profile`)

**Layout:** Two-column — left info card, right edit form

**Left card:**
- Circular avatar (120px) with red ring, upload overlay on hover
- Name (Montserrat 700)
- Email, phone
- Blood type badge (large, colored)
- isAvailable toggle: "Available to Donate" (green) / "Unavailable" (gray)
- Member since date

**Right form:**
- firstName, lastName, phone, gender (radio), age
- Address + MapPicker for location
- Save button (red)

---

### 10. Medical Record Page (`/medical-record`)

**Layout:** Wide single-column form with colored section headers

**Sections (each with colored left border):**

1. Demographics (blue border): dateOfBirth, gender
2. Biometrics (green border): weight (kg), height (cm) side by side
3. Blood Info (red border): bloodType dropdown with colored badges, hemoglobin (g/dL)
4. Plasma Info (purple border): proteinLevel (g/dL) — labeled "Required for plasma donation"
5. Vitals (orange border): bloodPressure systolic/diastolic, pulse (bpm), temperature (°C)
6. Medical History (gray border): chronicDiseases textarea
7. Donation History (teal border): lastBloodDonationDate, lastPlasmaDonationDate

**Auto-calculated section (read-only, light gray background):**
- Blood Eligibility: badge + reason + next date
- Plasma Eligibility: badge + reason + allowed volume + next date + donations this year / 24

---

### 11. Eligibility Page (`/eligibility`)

**Layout:** Two large cards side by side

**Blood Eligibility Card (red theme):**
- Blood drop icon (large, red)
- "Blood Donation Eligibility" heading
- Eligible (green badge) or Not Eligible (red badge)
- Reason text if not eligible
- Next eligible date with days countdown
- Circular progress showing days since last donation / 56

**Plasma Eligibility Card (purple theme):**
- Plasma bag icon (large, purple)
- "Plasma Donation Eligibility" heading
- Eligible (purple badge) or Not Eligible (gray badge)
- Allowed volume: "You can donate up to 750ml" (purple highlight)
- Donations this year: "14 / 24" with progress bar (purple)
- Next eligible date countdown
- Note: "Plasma compatibility uses ABO group only — Rh factor is not relevant"

---

### 12. Compatibility Page (`/compatibility`)

**Layout:** Full-width

**Elements:**
- User's blood type: large centered badge (colored per type)
- Two columns:
  - "Can Donate Blood To" (red header, green badges list)
  - "Can Receive Blood From" (blue header, blue badges list)
- Full 8×8 blood compatibility matrix table (green ✓ / red ✗ cells)
- Plasma section (purple header):
  - "Plasma Compatibility (ABO only)" explanation
  - 4×4 ABO table with purple compatible cells
  - Note: "AB is the universal plasma donor — O is the universal plasma recipient"

---

### 13. My Requests Page (`/requests`)

**Layout:** Tab + filter + list

**Tabs:** "Blood Donation Requests" (red) | "Plasma Donation Requests" (purple) | "Receive Requests" (blue)

**Request cards:**
- Blood type badge, donation type badge (Blood=red, Plasma=purple)
- Status badge, date, location address
- isUrgent: red flame icon + "URGENT" label
- Blockchain hash (monospace, small, copyable)
- Action buttons: Cancel (gray) / Respond (blue for matched)

---

### 14. Create Donation Request (`/requests/donate`)

**Layout:** Centered form card with two tabs at top

**Tab 1 — Blood Donation (red):**
- Blood type dropdown
- Donation date picker
- isUrgent toggle
- MapPicker
- Eligibility warning if not blood-eligible

**Tab 2 — Plasma Donation (purple):**
- Blood type dropdown
- Donation date picker
- isUrgent toggle
- MapPicker
- Allowed volume display: "Based on your weight, you can donate up to [X]ml"
- Eligibility warning if not plasma-eligible

---

### 15. Create Receive Request (`/requests/receive`)

**Layout:** Centered form card

**Elements:**
- Blood type dropdown
- "Request Type" toggle: Blood (red) | Plasma (purple)
- Date needed
- isUrgent toggle with orange warning banner
- MapPicker
- Submit button

---

### 16. Appointments Page (`/appointments`)

**Layout:** Split — appointment list left, book form right

**Appointment cards:** date, hospital, notes, status badge, donation type badge (Blood/Plasma), Cancel button

**Book form:** date picker, notes, submit

---

### 17. Medical Reports Page (`/reports`)

**Layout:** Upload zone top + file list

**Elements:**
- Drag-and-drop zone: dashed red border, upload icon, "Drop PDF or image (max 10MB)"
- File list: icon, filename, date, view + delete buttons

---

### 18. Notifications Page (`/notifications`)

**Layout:** Full-width list

**Elements:**
- "Mark all read" button
- Notification items with type icons: blood drop (donation), plasma bag (plasma), calendar (appointment), alert triangle (emergency), bell (general)
- Unread: light blue background + blue dot
- Empty state: bell icon + "You're all caught up"

---

### 19. Chatbot Page (`/chatbot`)

**Layout:** Full-height chat interface

**Elements:**
- Header: MedBridge bot avatar (red circle with RiRobot2Line icon) + "MedBridge Assistant" + "Online" green dot
- Suggested chips: "Am I eligible to donate blood?", "Am I eligible for plasma?", "What's my blood type compatible with?", "How often can I donate?"
- User messages: right-aligned, red bubble
- Bot messages: left-aligned, white card with shadow
- Input bar: text field + red send button
- Typing indicator: 3 animated dots

---

### 20. Hospital Dashboard (`/hospital/dashboard`)

**Layout:** AppLayout with hospital sidebar (blue accent)

**Elements:**
- 5 stat cards: Pending Requests | Blood Donations | Plasma Donations | Active Alerts (red pulse) | Low Inventory Items
- Bar chart: requests by type (Blood vs Plasma) and status this month — two colored bar series (red + purple)
- Low inventory table: blood type badge, available, required, status chip (Critical=red, Low=orange, OK=green)
- Quick actions: Review Requests | Send Alert | Manage Inventory

---

### 21. Hospital Profile (`/hospital/profile`)

**Layout:** Two-column

**Elements:**
- Name, email, phone, address
- isVerified badge (green "Verified ✓" or yellow "Pending Verification")
- hasBloodBank badge (blue "Has Blood Bank" or gray "No Blood Bank")
- Location MapDisplay
- Edit form with MapPicker

---

### 22. Hospital Requests Page (`/hospital/requests`)

**Layout:** Tab + filter + table

**Tabs:** Donation Requests | Receive Requests
**Filter chips:** All | Pending | Matched | Approved | Completed
**Table columns:** ID | Blood Type (badge) | Type (Blood/Plasma badge) | Requester | Date | Urgent | Status | Actions
**Row click** → request detail

---

### 23. Request Detail Page (`/hospital/requests/:type/:id`)

**Layout:** Two-column — details left, map right

**Elements:**
- Request info: all fields, blood type badge, donation type badge (Blood=red / Plasma=purple)
- If plasma: show requested volume
- User info card: name, blood type, eligibility status for both blood AND plasma
- Location MapDisplay
- Approve (green) / Reject (red) buttons with confirm dialogs
- Assign Donor modal: matched donors table with eligibility badges
- Blockchain hash if recorded

---

### 24. Matched Donors Page (`/hospital/matched-donors`)

**Layout:** Filter form + results table

**Filter:** bloodType, donation type (Blood/Plasma), location MapPicker, distance slider
**Table:** name, blood type badge, distance, blood eligibility badge, plasma eligibility badge, Set Unavailable toggle

---

### 25. Hospital Appointments (`/hospital/appointments`)

**Layout:** Schedule form + appointments table

**Schedule form:** donor search, date picker, notes, donation type (Blood/Plasma) toggle
**Table:** donor, date, type badge, notes, status, Complete / Reschedule buttons

---

### 26. Blood Inventory Page (`/hospital/inventory`)

**Layout:** 8-card grid + add form

**Inventory cards:**
- Blood type badge (large)
- Available bags (large number, green/red)
- Required bags
- Progress bar (red if below required)
- Edit button

**Add/Edit modal:** bloodType, availableBags, requiredBags
**Generate Report button** → modal with JSON

---

### 27. Send Alert Page (`/hospital/alerts`)

**Layout:** Form left + map preview right

**Elements:**
- Blood type dropdown (optional, "Any blood type" default)
- Required bags input
- Radius slider 5–50km (default 20)
- MapPicker for location
- Map preview: circle overlay showing radius
- Send Alert button (red, large, full width)
- Success: "Alert sent — 47 donors notified within 20km"

---

### 28. Hospital Notifications (`/hospital/notifications`)

Same layout as user notifications — hospital-scoped items

---

### 29. Admin Dashboard (`/admin/dashboard`)

**Layout:** AppLayout with dark navy sidebar (#1a237e)

**Elements:**
- 5 stat cards: Users | Hospitals | Blood Requests | Plasma Requests | Active Alerts
- Line chart: blood vs plasma requests over 30 days (two lines: red + purple)
- Pie chart: request status distribution
- Unverified hospitals urgent table with Verify button

---

### 30. Admin Users (`/admin/users`)

**Table:** userId, name, email, phone, role badge, isBanned badge, createdAt
**Actions:** Ban/Unban toggle, Delete (with confirm dialogs)
**Search + filter by banned status**

---

### 31. Admin Hospitals (`/admin/hospitals`)

**Table:** hospitalId, name, email, isVerified badge, hasBloodBank, createdAt
**Actions:** Verify (green), Delete (red)
**Filter:** All / Verified / Unverified

---

### 32. Admin Donation Requests (`/admin/donation-requests`)

**Table:** requestId, user, bloodType badge, date, isUrgent, status badge, blockchain hash
**Override status dropdown per row**
**Filter:** status, bloodType, isUrgent

---

### 33. Admin Receive Requests (`/admin/receive-requests`)

Same pattern as donation requests table

---

### 34. Admin Alerts (`/admin/alerts`)

**Table:** alertId, hospital, bloodType, requiredBags, radiusKm, status badge, createdAt
**Expand row** → MapDisplay of alert location
**Filter:** Active / Resolved

---

### 35. Admin Appointments (`/admin/appointments`)

**Table:** appointmentId, donor, hospital, date, type badge (Blood/Plasma), status badge
**Filter by status**

---

### 36. Blockchain Chain Explorer (`/blockchain`)

**Layout:** Full-width, optional dark theme

**Elements:**
- Chain validity banner: "Chain Valid ✓" (green) or "Chain Invalid ✗" (red)
- Block cards (newest first):
  - Block index badge
  - Event type badge: DONATION_REQUEST_CREATED (red) | RECEIVE_REQUEST_CREATED (blue) | REQUEST_REVIEWED (green)
  - Hash (monospace, truncated)
  - Timestamp
- Genesis block: gray, "Genesis Block" label
- Click → block detail

---

### 37. Block Detail Page (`/blockchain/block/:hash`)

**Layout:** Single detail card

**Elements:**
- Block index (large, top)
- Event type badge (colored)
- Full hash (monospace, copyable button)
- Previous hash (link to that block)
- Timestamp
- Nonce
- Data: JSON pretty-printed in dark code block
- Back link

---

## Component Design Specs

### BloodTypeBadge — colors per type
- O- : #b71c1c | O+ : #e53935 | A- : #e64a19 | A+ : #f4511e
- B- : #6a1b9a | B+ : #7b1fa2 | AB- : #1565c0 | AB+ : #0d47a1

### DonationTypeBadge
- Blood: red pill "🩸 Blood"
- Plasma: purple pill "🧬 Plasma"

### StatusBadge colors
- Pending: #fb8c00 | Matched: #1e88e5 | Approved: #43a047
- Completed: #00897b | Cancelled: #757575 | Rejected: #e53935
- Active: #e53935 (pulse animation) | Resolved: #43a047

### Sidebar Icons (React Icons ri set)
**User:** RiDashboardLine, RiDropLine, RiCalendarLine, RiHeartPulseLine, RiShieldCheckLine, RiFileList3Line, RiBellLine, RiRobot2Line
**Hospital:** RiDashboardLine, RiFileList3Line, RiUserSearchLine, RiCalendarCheckLine, RiDropLine, RiAlertLine, RiBellLine
**Admin (navy):** RiDashboardLine, RiGroupLine, RiHospitalLine, RiDropLine, RiBellLine, RiAlertLine, RiCalendarLine

### Typography Scale (Montserrat)
- Hero heading: 64px / 800 weight
- Section heading: 36px / 700 weight
- Card title: 20px / 600 weight
- Body: 15px / 400 weight
- Label/badge: 12px / 600 weight
- Monospace (blockchain): JetBrains Mono or system monospace

---

## Mobile Design Notes

- Bottom tab navigation (5 tabs) replaces sidebar on mobile
- Cards stack vertically, tables become scrollable card lists
- MapPicker has "Use My Location" GPS button
- OTP inputs: 48px touch targets
- All buttons: minimum 44px height
- Hero section: single column on mobile, illustration below text
