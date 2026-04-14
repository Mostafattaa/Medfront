# MedBridge — Frontend Documentation

## Project Overview

MedBridge is an Egyptian blood donation management platform connecting donors, hospitals, and administrators across Egypt.
Built on top of the MedBridge REST API deployed at Vercel.

**Backend API Base URL:** `https://medbackk.vercel.app`
**API Docs:** `https://medbackk.vercel.app/api-docs`

---

## Egyptian Context (UI/UX Notes)

- Language: English only — consistent with backend error messages, medical terminology, and Egyptian medical platform standards (Vezeeta, Chefaa)
- Phone validation: Egyptian format (01x — 11 digits)
- Location: Egyptian cities, governorates, coordinates
- Emergency alerts radius: 20 km (urban Egyptian density)
- Blood type display should be prominent — blood donation is a civic duty in Egypt
- Color palette: red (blood/urgency) + white + deep blue (medical trust)
- No RTL or Arabic — can be added later as an i18n layer if needed

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite |
| Language | JavaScript — all files `.jsx` / `.js` |
| Routing | React Router v6 |
| State Management | Zustand (persisted to localStorage) |
| Server State | TanStack Query v5 |
| Styling | Tailwind CSS + Material Tailwind (`@material-tailwind/react`) |
| Font | Montserrat (Google Fonts) — loaded via `@import` in `index.css` |
| Icons | React Icons (ri, md, fa, hi, bi sets) |
| Forms | React Hook Form |
| HTTP Client | Axios (interceptors for token attach + auto-refresh) |
| Maps | Leaflet + react-leaflet (GeoJSON location picker) |
| Push Notifications | Firebase JS SDK v10 (FCM) |
| File Uploads | react-dropzone (Cloudinary via backend) |
| Charts | Recharts |
| Toasts | react-hot-toast |

---

## Environment Variables (fully configured)

```env
VITE_API_BASE_URL=https://medbackk.vercel.app

VITE_FIREBASE_API_KEY=AIzaSyBp92eDNt1zPv8UP4yaDQTJOHI-SvrcZnY
VITE_FIREBASE_AUTH_DOMAIN=medbridgee.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=medbridgee
VITE_FIREBASE_STORAGE_BUCKET=medbridgee.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=883338286515
VITE_FIREBASE_APP_ID=1:883338286515:web:944a5ad0c4389ba15ee7c6
VITE_FIREBASE_MEASUREMENT_ID=G-MFMY1PDY33
VITE_FIREBASE_VAPID_KEY=BP0snXvrftTiqx8q2cRB2iZUVBnmz9nkLFUkDseRcKrnqSA2eaG9u2SnuiaVtahC92oGDN0JOycZC66hr0OyCc4
```

> `http://localhost:5173` is already whitelisted in the backend CORS config — local dev works out of the box.

---

## Architecture — Clean Code Structure

```
MedFront/
├── public/
│   └── firebase-messaging-sw.js   # FCM service worker
├── src/
│   ├── api/
│   │   ├── client.js              # Axios instance + interceptors
│   │   ├── auth.api.js
│   │   ├── user.api.js
│   │   ├── hospital.api.js
│   │   ├── admin.api.js
│   │   ├── blockchain.api.js
│   │   └── chatbot.api.js
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── AppLayout.jsx
│   │   │   └── AuthLayout.jsx
│   │   ├── cards/
│   │   │   ├── RequestCard.jsx
│   │   │   ├── NotificationCard.jsx
│   │   │   └── InventoryCard.jsx
│   │   └── shared/
│   │       ├── BloodTypeBadge.jsx
│   │       ├── StatusBadge.jsx
│   │       ├── MapPicker.jsx
│   │       ├── MapDisplay.jsx
│   │       ├── LoadingSpinner.jsx
│   │       ├── EmptyState.jsx
│   │       └── ConfirmDialog.jsx
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── HospitalRegisterPage.jsx
│   │   │   ├── VerifyEmailPage.jsx
│   │   │   ├── ForgotPasswordPage.jsx
│   │   │   └── ResetPasswordPage.jsx
│   │   ├── user/
│   │   │   ├── UserDashboard.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── MedicalRecordPage.jsx
│   │   │   ├── EligibilityPage.jsx
│   │   │   ├── CompatibilityPage.jsx
│   │   │   ├── MyRequestsPage.jsx
│   │   │   ├── DonateRequestPage.jsx
│   │   │   ├── ReceiveRequestPage.jsx
│   │   │   ├── AppointmentsPage.jsx
│   │   │   ├── MedicalReportsPage.jsx
│   │   │   ├── NotificationsPage.jsx
│   │   │   └── ChatbotPage.jsx
│   │   ├── hospital/
│   │   │   ├── HospitalDashboard.jsx
│   │   │   ├── HospitalProfilePage.jsx
│   │   │   ├── HospitalRequestsPage.jsx
│   │   │   ├── RequestDetailPage.jsx
│   │   │   ├── MatchedDonorsPage.jsx
│   │   │   ├── HospitalAppointmentsPage.jsx
│   │   │   ├── InventoryPage.jsx
│   │   │   ├── SendAlertPage.jsx
│   │   │   └── HospitalNotificationsPage.jsx
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminUsersPage.jsx
│   │   │   ├── AdminHospitalsPage.jsx
│   │   │   ├── AdminDonationRequestsPage.jsx
│   │   │   ├── AdminReceiveRequestsPage.jsx
│   │   │   ├── AdminAlertsPage.jsx
│   │   │   └── AdminAppointmentsPage.jsx
│   │   └── blockchain/
│   │       ├── ChainExplorerPage.jsx
│   │       └── BlockDetailPage.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useNotifications.js
│   │   └── useGeolocation.js
│   ├── store/
│   │   ├── authStore.js
│   │   └── notificationStore.js
│   ├── utils/
│   │   ├── bloodCompatibility.js
│   │   ├── eligibility.js
│   │   └── formatters.js
│   ├── router/
│   │   └── index.jsx
│   ├── firebase.js
│   └── main.jsx
├── .env
├── tasks.md
├── README.md
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## User Roles

| Role | Access |
|---|---|
| Guest | Landing, Login, Register |
| User | Donor dashboard, requests, appointments, medical record, chatbot |
| Hospital | Hospital dashboard, requests review, inventory, alerts, matching |
| Admin | Admin panel — users, hospitals, requests, alerts, stats |

---

## Pages Index

### Auth Pages
- `/` — Landing Page (creative hero, stats, how it works, blood + plasma sections, testimonials, CTA)
- `/about` — About Us page (mission, team, platform story, Egypt focus)
- `/login` — User / Hospital login (tab toggle)
- `/register` — User registration
- `/register/hospital` — Hospital registration
- `/verify-email` — OTP email verification
- `/forgot-password` — Request password reset
- `/reset-password` — Set new password

### User Pages
- `/dashboard` — User dashboard
- `/profile` — View/edit profile + avatar upload
- `/medical-record` — Create/update medical record
- `/eligibility` — Blood & plasma eligibility status
- `/compatibility` — Blood compatibility chart
- `/requests` — My donation + receive requests
- `/requests/donate` — Create donation request
- `/requests/receive` — Create receive request
- `/appointments` — My appointments
- `/reports` — Medical reports
- `/notifications` — Notification center
- `/chatbot` — AI health chatbot

### Hospital Pages
- `/hospital/dashboard` — Hospital dashboard
- `/hospital/profile` — Hospital profile
- `/hospital/requests` — All pending requests
- `/hospital/requests/:type/:id` — Request detail + review
- `/hospital/matched-donors` — Donor matching tool
- `/hospital/appointments` — Manage appointments
- `/hospital/inventory` — Blood inventory
- `/hospital/alerts` — Send emergency alert
- `/hospital/notifications` — Hospital notifications

### Admin Pages
- `/admin/dashboard` — System stats
- `/admin/users` — User management
- `/admin/hospitals` — Hospital management + verification
- `/admin/donation-requests` — All donation requests
- `/admin/receive-requests` — All receive requests
- `/admin/alerts` — All emergency alerts
- `/admin/appointments` — All appointments

### Blockchain Pages
- `/blockchain` — Chain explorer
- `/blockchain/block/:hash` — Block detail

---

## Installation

```bash
npm create vite@latest medfront -- --template react
cd medfront

npm install react-router-dom@6 zustand @tanstack/react-query axios \
  react-hook-form react-icons react-hot-toast \
  leaflet react-leaflet recharts react-dropzone firebase

npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

npm install @material-tailwind/react
```

### tailwind.config.js
```js
const withMT = require("@material-tailwind/react/utils/withMT");
module.exports = withMT({
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
      },
      colors: {
        primary: "#e53935",
        secondary: "#1e88e5",
        plasma: "#7b1fa2", // purple accent for plasma donation
      },
    },
  },
  plugins: [],
});
```

### src/index.css (add at top)
```css
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap');
```

### vite.config.js
```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
```

---

## State Management — Why Zustand

| | Context API | Redux Toolkit | Zustand |
|---|---|---|---|
| Boilerplate | Low | High | Minimal |
| Re-render behavior | Re-renders entire subtree | Optimized | Optimized |
| Persistence | Manual | redux-persist | Built-in middleware |
| DevTools | No | Yes | Yes (via middleware) |
| Learning curve | None | Steep | Near zero |
| Best for | Simple/local state | Large complex apps | Small-medium apps |

**This project uses:** Zustand for client state (auth tokens, unread count) + TanStack Query for all server state (API data, caching, background refetch). This is the modern standard — no overlap, no redundancy.

---

1. Login → `accessToken` (15 min) + `refreshToken` (30 days) stored in Zustand + localStorage
2. Every request → Axios interceptor attaches `Authorization: Bearer <accessToken>`
3. 401 response → interceptor calls `POST /api/user/refresh-token` → retries original request
4. Logout → `POST /api/user/logout` → clears store + localStorage

---

## Key Business Rules

- Eligibility is server-side only — frontend displays result, never recalculates
- **Blood donation:** O- = universal donor, AB+ = universal recipient, 56-day interval, age 18–65, weight ≥50kg
- **Plasma donation:** ABO compatibility only (Rh ignored), 7-day interval, max 24/year, volume by weight (50–59kg=625ml, 60–69kg=750ml, ≥70kg=800ml)
- Hospital must be admin-verified before login works
- User must verify email via OTP before login works
- isUrgent receive requests → push notifications to nearby donors (15 km)
- Phone numbers follow Egyptian format (01x — 11 digits)
