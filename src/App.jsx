import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "./store/authStore";
import useUIStore from "./store/uiStore.js";
import Navbar from "./components/layout/Navbar.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import ChatbotFAB from "./components/shared/ChatbotFAB.jsx";

// Auth / Public
import LandingPage from "./pages/auth/LandingPage.jsx";
import AboutPage from "./pages/auth/AboutPage.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
import HospitalRegisterPage from "./pages/auth/HospitalRegisterPage.jsx";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage.jsx";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage.jsx";
import ReschedulePage from "./pages/public/ReschedulePage.jsx";

// User
import UserDashboard from "./pages/user/UserDashboard.jsx";
import ProfilePage from "./pages/user/ProfilePage.jsx";
import MedicalRecordPage from "./pages/user/MedicalRecordPage.jsx";
import EligibilityPage from "./pages/user/EligibilityPage.jsx";
import CompatibilityPage from "./pages/user/CompatibilityPage.jsx";
import MyRequestsPage from "./pages/user/MyRequestsPage.jsx";
import DonateRequestPage from "./pages/user/DonateRequestPage.jsx";
import ReceiveRequestPage from "./pages/user/ReceiveRequestPage.jsx";
import AppointmentsPage from "./pages/user/AppointmentsPage.jsx";
import MedicalReportsPage from "./pages/user/MedicalReportsPage.jsx";
import NotificationsPage from "./pages/user/NotificationsPage.jsx";
import ChatbotPage from "./pages/user/ChatbotPage.jsx";
import BloodBoardPage from "./pages/user/BloodBoardPage.jsx";
import DonationHistoryPage from "./pages/user/DonationHistoryPage.jsx";

// Hospital
import HospitalDashboard from "./pages/hospital/HospitalDashboard.jsx";
import HospitalProfilePage from "./pages/hospital/HospitalProfilePage.jsx";
import HospitalRequestsPage from "./pages/hospital/HospitalRequestsPage.jsx";
import RequestDetailPage from "./pages/hospital/RequestDetailPage.jsx";
import MatchedDonorsPage from "./pages/hospital/MatchedDonorsPage.jsx";
import HospitalAppointmentsPage from "./pages/hospital/HospitalAppointmentsPage.jsx";
import InventoryPage from "./pages/hospital/InventoryPage.jsx";
import SendAlertPage from "./pages/hospital/SendAlertPage.jsx";
import HospitalNotificationsPage from "./pages/hospital/HospitalNotificationsPage.jsx";
import HospitalReceiveRequestPage from "./pages/hospital/HospitalReceiveRequestPage.jsx";
import HospitalBloodBoardPage from "./pages/hospital/HospitalBloodBoardPage.jsx";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsersPage from "./pages/admin/AdminUsersPage.jsx";
import AdminHospitalsPage from "./pages/admin/AdminHospitalsPage.jsx";
import AdminDonationRequestsPage from "./pages/admin/AdminDonationRequestsPage.jsx";
import AdminReceiveRequestsPage from "./pages/admin/AdminReceiveRequestsPage.jsx";
import AdminAlertsPage from "./pages/admin/AdminAlertsPage.jsx";
import AdminAppointmentsPage from "./pages/admin/AdminAppointmentsPage.jsx";
import AdminProfilePage from "./pages/admin/AdminProfilePage.jsx";

// Blockchain
import ChainExplorerPage from "./pages/blockchain/ChainExplorerPage.jsx";
import BlockDetailPage from "./pages/blockchain/BlockDetailPage.jsx";

import NotFoundPage from "./pages/NotFoundPage.jsx";
import HowItWorksPage from "./pages/HowItWorksPage.jsx";
import BloodFinderPage from "./pages/BloodFinderPage.jsx";
import PrivacyPolicyPage from "./pages/auth/PrivacyPolicyPage.jsx";
import EligibilityInfoPage from "./pages/auth/EligibilityInfoPage.jsx";
import CompatibilityInfoPage from "./pages/auth/CompatibilityInfoPage.jsx";
import SupportPage from "./pages/auth/SupportPage.jsx";

// Shared
import ChangePasswordPage from "./pages/shared/ChangePasswordPage.jsx";

const ROLE_HOME = {
  User: "/dashboard",
  Hospital: "/hospital/dashboard",
  Admin: "/admin/dashboard",
};

// Redirect logged-in users away from guest pages
function GuestRoute({ children }) {
  const { accessToken, role } = useAuthStore();
  if (accessToken)
    return <Navigate to={ROLE_HOME[role] || "/dashboard"} replace />;
  return children;
}

// Redirect unauthenticated users to login
function PrivateRoute({ children, allowedRoles }) {
  const { accessToken, role } = useAuthStore();
  if (!accessToken) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role))
    return <Navigate to={ROLE_HOME[role] || "/login"} replace />;
  return children;
}

// Layout wrapper for authenticated pages (sidebar + content)
function DashboardLayout({ children }) {
  const { sidebarOpen, closeSidebar, toggleSidebar } = useUIStore();
  return (
    <div className="flex flex-1 min-h-0 relative">
      {/* Desktop sidebar */}
      <div className="hidden md:block flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={closeSidebar}
          />
          <div className="fixed top-0 left-0 h-full z-50 md:hidden shadow-2xl">
            <Sidebar onNavigate={closeSidebar} />
          </div>
        </>
      )}

      {/* Floating sidebar toggle tab — mobile only, logged in only */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed left-0 top-1/2 -translate-y-1/2 z-30 bg-white border border-gray-200 border-l-0 rounded-r-xl shadow-md px-1.5 py-3 flex flex-col items-center gap-1"
        aria-label="Toggle sidebar"
      >
        <span className="w-4 h-0.5 bg-gray-500 rounded" />
        <span className="w-4 h-0.5 bg-gray-500 rounded" />
        <span className="w-4 h-0.5 bg-gray-500 rounded" />
      </button>

      <main className="flex-1 p-4 md:p-6 overflow-auto pl-6">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-gray-50">
        {/* Global Navbar — always visible */}
        <Navbar />

        <Routes>
          {/* Public — accessible to everyone including logged-in users */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/blood-finder" element={<BloodFinderPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/eligibility-info" element={<EligibilityInfoPage />} />
          <Route path="/compatibility-info" element={<CompatibilityInfoPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register/hospital"
            element={
              <GuestRoute>
                <HospitalRegisterPage />
              </GuestRoute>
            }
          />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route
            path="/forgot-password"
            element={
              <GuestRoute>
                <ForgotPasswordPage />
              </GuestRoute>
            }
          />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/reschedule/:token" element={<ReschedulePage />} />
          <Route
            path="/blockchain"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <ChainExplorerPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/blockchain/block/:hash"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <BlockDetailPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <UserDashboard />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <ProfilePage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/medical-record"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <MedicalRecordPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/eligibility"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <EligibilityPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/compatibility"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <CompatibilityPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/requests"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <MyRequestsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/requests/donate"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <DonateRequestPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/requests/donate/:id"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <DonateRequestPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/requests/receive"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <ReceiveRequestPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/requests/receive/:id"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <ReceiveRequestPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <AppointmentsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <MedicalReportsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <NotificationsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/chatbot"
            element={
              <PrivateRoute>
                <DashboardLayout>
                  <ChatbotPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/blood-board"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <BloodBoardPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/donation-history"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <DonationHistoryPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/change-password"
            element={
              <PrivateRoute allowedRoles={["User"]}>
                <DashboardLayout>
                  <ChangePasswordPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          {/* Hospital routes */}
          <Route
            path="/hospital/dashboard"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <HospitalDashboard />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/profile"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <HospitalProfilePage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/requests"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <HospitalRequestsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/requests/:type/:id"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <RequestDetailPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/matched-donors"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <MatchedDonorsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/appointments"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <HospitalAppointmentsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/inventory"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <InventoryPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/alerts"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <SendAlertPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/notifications"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <HospitalNotificationsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/receive-request"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <HospitalReceiveRequestPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/blood-board"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <HospitalBloodBoardPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/hospital/change-password"
            element={
              <PrivateRoute allowedRoles={["Hospital"]}>
                <DashboardLayout>
                  <ChangePasswordPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminUsersPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/hospitals"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminHospitalsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/donation-requests"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminDonationRequestsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/receive-requests"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminReceiveRequestsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/alerts"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminAlertsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/appointments"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminAppointmentsPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <AdminProfilePage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/change-password"
            element={
              <PrivateRoute allowedRoles={["Admin"]}>
                <DashboardLayout>
                  <ChangePasswordPage />
                </DashboardLayout>
              </PrivateRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        {/* Global Chatbot Floating Action Button */}
        <ChatbotFAB />
      </div>
    </BrowserRouter>
  );
}
