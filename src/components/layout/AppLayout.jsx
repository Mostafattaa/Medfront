import { Outlet, NavLink } from "react-router-dom";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "./Sidebar.jsx";
import Navbar from "./Navbar.jsx";
import useAuthStore from "../../store/authStore";
import { getProfile } from "../../api/user.api";
import { getHospitalProfile } from "../../api/hospital.api";
import { MdBloodtype } from "react-icons/md";
import {
  RiDashboardLine,
  RiCalendarLine,
  RiHeartPulseLine,
  RiBellLine,
  RiFileList3Line,
  RiUserSearchLine,
  RiAlertLine,
  RiGroupLine,
  RiHospitalLine,
} from "react-icons/ri";

const MOBILE_USER = [
  { to: "/dashboard", icon: RiDashboardLine, label: "Home" },
  { to: "/requests", icon: MdBloodtype, label: "Requests" },
  { to: "/appointments", icon: RiCalendarLine, label: "Appts" },
  { to: "/medical-record", icon: RiHeartPulseLine, label: "Record" },
  { to: "/notifications", icon: RiBellLine, label: "Alerts" },
];
const MOBILE_HOSPITAL = [
  { to: "/hospital/dashboard", icon: RiDashboardLine, label: "Home" },
  { to: "/hospital/requests", icon: RiFileList3Line, label: "Requests" },
  { to: "/hospital/matched-donors", icon: RiUserSearchLine, label: "Donors" },
  { to: "/hospital/inventory", icon: MdBloodtype, label: "Inventory" },
  { to: "/hospital/alerts", icon: RiAlertLine, label: "Alert" },
];
const MOBILE_ADMIN = [
  { to: "/admin/dashboard", icon: RiDashboardLine, label: "Home" },
  { to: "/admin/users", icon: RiGroupLine, label: "Users" },
  { to: "/admin/hospitals", icon: RiHospitalLine, label: "Hospitals" },
  { to: "/admin/donation-requests", icon: MdBloodtype, label: "Requests" },
  { to: "/admin/alerts", icon: RiAlertLine, label: "Alerts" },
];
const MOBILE_MAP = {
  User: MOBILE_USER,
  Hospital: MOBILE_HOSPITAL,
  Admin: MOBILE_ADMIN,
};

export default function AppLayout() {
  const { role, accessToken, setAuth, refreshToken, user } = useAuthStore();
  const mobileLinks = MOBILE_MAP[role] || MOBILE_USER;
  const isAdmin = role === "Admin";

  // Hydrate the full user/hospital profile (with location) into the store on app load.
  // The login response only returns minimal data — location is only in the full profile.
  const isHospital = role === "Hospital";
  const { data: profileData } = useQuery({
    queryKey: ["app-profile", role],
    queryFn: isHospital ? getHospitalProfile : getProfile,
    enabled: !!accessToken && role !== "Admin",
    staleTime: 5 * 60 * 1000, // re-fetch at most every 5 minutes
  });

  useEffect(() => {
    if (!profileData) return;
    const freshUser = isHospital
      ? profileData?.data?.hospital || profileData?.data || profileData
      : profileData?.data || profileData;
    if (freshUser?._id) {
      setAuth({ accessToken, refreshToken, user: freshUser, role });
    }
  }, [profileData]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar — hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-4 md:p-6 overflow-auto pb-20 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav
        className={`md:hidden fixed bottom-0 left-0 right-0 z-50 flex justify-around items-center h-16 border-t shadow-lg ${isAdmin ? "bg-[#1a237e] border-white/10" : "bg-white border-gray-100"}`}
      >
        {mobileLinks.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-all ${
                isActive
                  ? isAdmin
                    ? "text-white"
                    : "text-primary"
                  : isAdmin
                    ? "text-white/40"
                    : "text-gray-400"
              }`
            }
          >
            <Icon size={20} />
            <span className="text-[10px] font-bold">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
