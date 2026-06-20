import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute.jsx";
import RoleGuard from "./RoleGuard.jsx";
import GuestRoute from "./GuestRoute.jsx";

// Auth / Public
import LandingPage from "../pages/auth/LandingPage.jsx";
import AboutPage from "../pages/auth/AboutPage.jsx";
import LoginPage from "../pages/auth/LoginPage.jsx";
import RegisterPage from "../pages/auth/RegisterPage.jsx";
import HospitalRegisterPage from "../pages/auth/HospitalRegisterPage.jsx";
import VerifyEmailPage from "../pages/auth/VerifyEmailPage.jsx";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage.jsx";

// User
import UserDashboard from "../pages/user/UserDashboard.jsx";
import ProfilePage from "../pages/user/ProfilePage.jsx";
import MedicalRecordPage from "../pages/user/MedicalRecordPage.jsx";
import EligibilityPage from "../pages/user/EligibilityPage.jsx";
import CompatibilityPage from "../pages/user/CompatibilityPage.jsx";
import MyRequestsPage from "../pages/user/MyRequestsPage.jsx";
import DonateRequestPage from "../pages/user/DonateRequestPage.jsx";
import ReceiveRequestPage from "../pages/user/ReceiveRequestPage.jsx";
import AppointmentsPage from "../pages/user/AppointmentsPage.jsx";
import MedicalReportsPage from "../pages/user/MedicalReportsPage.jsx";
import NotificationsPage from "../pages/user/NotificationsPage.jsx";
import ChatbotPage from "../pages/user/ChatbotPage.jsx";

// Hospital
import HospitalDashboard from "../pages/hospital/HospitalDashboard.jsx";
import HospitalProfilePage from "../pages/hospital/HospitalProfilePage.jsx";
import HospitalRequestsPage from "../pages/hospital/HospitalRequestsPage.jsx";
import RequestDetailPage from "../pages/hospital/RequestDetailPage.jsx";
import MatchedDonorsPage from "../pages/hospital/MatchedDonorsPage.jsx";
import HospitalAppointmentsPage from "../pages/hospital/HospitalAppointmentsPage.jsx";
import InventoryPage from "../pages/hospital/InventoryPage.jsx";
import SendAlertPage from "../pages/hospital/SendAlertPage.jsx";
import HospitalNotificationsPage from "../pages/hospital/HospitalNotificationsPage.jsx";

// Admin
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import AdminUsersPage from "../pages/admin/AdminUsersPage.jsx";
import AdminHospitalsPage from "../pages/admin/AdminHospitalsPage.jsx";
import AdminDonationRequestsPage from "../pages/admin/AdminDonationRequestsPage.jsx";
import AdminReceiveRequestsPage from "../pages/admin/AdminReceiveRequestsPage.jsx";
import AdminAlertsPage from "../pages/admin/AdminAlertsPage.jsx";
import AdminAppointmentsPage from "../pages/admin/AdminAppointmentsPage.jsx";

// Blockchain
import ChainExplorerPage from "../pages/blockchain/ChainExplorerPage.jsx";
import BlockDetailPage from "../pages/blockchain/BlockDetailPage.jsx";

// Layout
import AppLayout from "../components/layout/AppLayout.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";

const router = createBrowserRouter(
  [
    // Public
    { path: "/", element: <GuestRoute><LandingPage /></GuestRoute> },
    { path: "/about", element: <AboutPage /> },
  { path: "/login", element: <GuestRoute><LoginPage /></GuestRoute> },
  { path: "/register", element: <GuestRoute><RegisterPage /></GuestRoute> },
  { path: "/register/hospital", element: <GuestRoute><HospitalRegisterPage /></GuestRoute> },
  { path: "/verify-email", element: <VerifyEmailPage /> },
  { path: "/forgot-password", element: <GuestRoute><ForgotPasswordPage /></GuestRoute> },
  { path: "/reset-password", element: <ResetPasswordPage /> },
  { path: "/blockchain", element: <ChainExplorerPage /> },
  { path: "/blockchain/block/:hash", element: <BlockDetailPage /> },

  // User routes
  {
    element: <ProtectedRoute><RoleGuard allowedRoles={["User"]}><AppLayout /></RoleGuard></ProtectedRoute>,
    children: [
      { path: "/dashboard", element: <UserDashboard /> },
      { path: "/profile", element: <ProfilePage /> },
      { path: "/medical-record", element: <MedicalRecordPage /> },
      { path: "/eligibility", element: <EligibilityPage /> },
      { path: "/compatibility", element: <CompatibilityPage /> },
      { path: "/requests", element: <MyRequestsPage /> },
      { path: "/requests/donate", element: <DonateRequestPage /> },
      { path: "/requests/donate/:id", element: <DonateRequestPage /> },
      { path: "/requests/receive", element: <ReceiveRequestPage /> },
      { path: "/requests/receive/:id", element: <ReceiveRequestPage /> },
      { path: "/appointments", element: <AppointmentsPage /> },
      { path: "/reports", element: <MedicalReportsPage /> },
      { path: "/notifications", element: <NotificationsPage /> },
      { path: "/chatbot", element: <ChatbotPage /> },
    ],
  },

  // Hospital routes
  {
    element: <ProtectedRoute><RoleGuard allowedRoles={["Hospital"]}><AppLayout /></RoleGuard></ProtectedRoute>,
    children: [
      { path: "/hospital/dashboard", element: <HospitalDashboard /> },
      { path: "/hospital/profile", element: <HospitalProfilePage /> },
      { path: "/hospital/requests", element: <HospitalRequestsPage /> },
      { path: "/hospital/requests/:type/:id", element: <RequestDetailPage /> },
      { path: "/hospital/matched-donors", element: <MatchedDonorsPage /> },
      { path: "/hospital/appointments", element: <HospitalAppointmentsPage /> },
      { path: "/hospital/inventory", element: <InventoryPage /> },
      { path: "/hospital/alerts", element: <SendAlertPage /> },
      { path: "/hospital/notifications", element: <HospitalNotificationsPage /> },
    ],
  },

  // Admin routes
  {
    element: <ProtectedRoute><RoleGuard allowedRoles={["Admin"]}><AppLayout /></RoleGuard></ProtectedRoute>,
    children: [
      { path: "/admin/dashboard", element: <AdminDashboard /> },
      { path: "/admin/users", element: <AdminUsersPage /> },
      { path: "/admin/hospitals", element: <AdminHospitalsPage /> },
      { path: "/admin/donation-requests", element: <AdminDonationRequestsPage /> },
      { path: "/admin/receive-requests", element: <AdminReceiveRequestsPage /> },
      { path: "/admin/alerts", element: <AdminAlertsPage /> },
      { path: "/admin/appointments", element: <AdminAppointmentsPage /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
  ],
  { future: { v7_startTransition: true } }
);

export default router;
