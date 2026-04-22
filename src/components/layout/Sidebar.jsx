import { NavLink } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { MdBloodtype } from "react-icons/md";
import {
  RiDashboardLine,
  RiCalendarLine,
  RiHeartPulseLine,
  RiShieldCheckLine,
  RiFileList3Line,
  RiBellLine,
  RiRobot2Line,
  RiUserSearchLine,
  RiCalendarCheckLine,
  RiAlertLine,
  RiGroupLine,
  RiHospitalLine,
  RiDropLine,
  RiLinksLine,
  RiUserLine,
  RiHistoryLine,
  RiAddCircleLine,
} from "react-icons/ri";
import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "../../api/user.api";
import { getHospitalNotifications } from "../../api/hospital.api";

const USER_LINKS = [
  {
    to: "/dashboard",
    icon: RiDashboardLine,
    label: "Dashboard",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    to: "/blood-board",
    icon: RiDropLine,
    label: "Blood Board",
    color: "text-red-600",
    bg: "bg-red-50",
  },
  {
    to: "/requests",
    icon: MdBloodtype,
    label: "My Requests",
    color: "text-red-600",
    bg: "bg-red-50",
  },
  {
    to: "/appointments",
    icon: RiCalendarLine,
    label: "Appointments",
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    to: "/medical-record",
    icon: RiHeartPulseLine,
    label: "Medical Record",
    color: "text-pink-600",
    bg: "bg-pink-50",
  },
  {
    to: "/eligibility",
    icon: RiShieldCheckLine,
    label: "Eligibility",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    to: "/compatibility",
    icon: RiDropLine,
    label: "Compatibility",
    color: "text-cyan-600",
    bg: "bg-cyan-50",
  },
  {
    to: "/reports",
    icon: RiFileList3Line,
    label: "Reports",
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    to: "/notifications",
    icon: RiBellLine,
    label: "Notifications",
    color: "text-yellow-600",
    bg: "bg-yellow-50",
  },
  {
    to: "/donation-history",
    icon: RiHistoryLine,
    label: "Donation History",
    color: "text-teal-600",
    bg: "bg-teal-50",
  },
  {
    to: "/chatbot",
    icon: RiRobot2Line,
    label: "AI Assistant",
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
];

const HOSPITAL_LINKS = [
  {
    to: "/hospital/dashboard",
    icon: RiDashboardLine,
    label: "Dashboard",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    to: "/hospital/requests",
    icon: RiFileList3Line,
    label: "Requests",
    color: "text-red-600",
    bg: "bg-red-50",
  },
  {
    to: "/hospital/matched-donors",
    icon: RiUserSearchLine,
    label: "Matched Donors",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    to: "/hospital/appointments",
    icon: RiCalendarCheckLine,
    label: "Appointments",
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    to: "/hospital/inventory",
    icon: MdBloodtype,
    label: "Inventory",
    color: "text-pink-600",
    bg: "bg-pink-50",
  },
  {
    to: "/hospital/alerts",
    icon: RiAlertLine,
    label: "Send Alert",
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    to: "/hospital/notifications",
    icon: RiBellLine,
    label: "Notifications",
    color: "text-yellow-600",
    bg: "bg-yellow-50",
  },
  {
    to: "/hospital/receive-request",
    icon: RiAddCircleLine,
    label: "Submit Blood Request",
    color: "text-red-600",
    bg: "bg-red-50",
  },
];

const ADMIN_LINKS = [
  {
    to: "/admin/dashboard",
    icon: RiDashboardLine,
    label: "Dashboard",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    to: "/admin/profile",
    icon: RiUserLine,
    label: "My Profile",
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    to: "/admin/users",
    icon: RiGroupLine,
    label: "Users",
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    to: "/admin/hospitals",
    icon: RiHospitalLine,
    label: "Hospitals",
    color: "text-cyan-600",
    bg: "bg-cyan-50",
  },
  {
    to: "/admin/donation-requests",
    icon: MdBloodtype,
    label: "Donation Requests",
    color: "text-red-600",
    bg: "bg-red-50",
  },
  {
    to: "/admin/receive-requests",
    icon: RiDropLine,
    label: "Receive Requests",
    color: "text-pink-600",
    bg: "bg-pink-50",
  },
  {
    to: "/admin/alerts",
    icon: RiAlertLine,
    label: "Alerts",
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    to: "/admin/appointments",
    icon: RiCalendarLine,
    label: "Appointments",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    to: "/blockchain",
    icon: RiLinksLine,
    label: "Blockchain",
    color: "text-slate-600",
    bg: "bg-slate-100",
  },
];

const LINKS_MAP = {
  User: USER_LINKS,
  Hospital: HOSPITAL_LINKS,
  Admin: ADMIN_LINKS,
};

const ROLE_ACCENT = {
  User: { 
    border: "border-red-100", 
    dot: "bg-red-500", 
    label: "text-red-600",
    sidebarBg: "bg-red-50/30"
  },
  Hospital: {
    border: "border-blue-100",
    dot: "bg-blue-500",
    label: "text-blue-600",
    sidebarBg: "bg-blue-50/30"
  },
  Admin: {
    border: "border-violet-100",
    dot: "bg-violet-500",
    label: "text-violet-600",
    sidebarBg: "bg-violet-50/30"
  },
};

export default function Sidebar({ onNavigate }) {
  const { role, user } = useAuthStore();
  const links = LINKS_MAP[role] || [];
  const accent = ROLE_ACCENT[role] || ROLE_ACCENT.User;

  // Fetch notifications with polling
  const { data: notifData } = useQuery({
    queryKey: ["sidebar-notifications", role],
    queryFn: role === "Hospital" ? getHospitalNotifications : getNotifications,
    refetchInterval: 30000,
    enabled: !!user,
  });

  const notifications = notifData?.data || [];
  const unreadCountMap = {};

  notifications
    .filter((n) => !n.isRead)
    .forEach((n) => {
      let key = "notifications"; // Default
      if (n.appointmentId) key = "appointments";
      if (n.requestId) key = "requests";

      unreadCountMap[key] = (unreadCountMap[key] || 0) + 1;
    });

  return (
    <aside className={`w-60 h-full flex flex-col ${accent.sidebarBg} border-r border-gray-100 py-4 px-3 overflow-y-auto transition-colors duration-500`}>
      {/* Role badge */}
      <div
        className={`flex items-center gap-2 px-3 py-2 mb-4 rounded-xl border ${accent.border} bg-white shadow-sm`}
      >
        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${accent.dot}`} />
        <span
          className={`text-xs font-bold uppercase tracking-wide ${accent.label}`}
        >
          {role} Portal
        </span>
      </div>

      <nav className="flex flex-col gap-0.5 flex-1">
        {links.map(({ to, icon: Icon, label, color, bg }) => {
          // Badge Logic
          let badge = null;

          if (label === "Notifications" && unreadCountMap.notifications) {
            badge = unreadCountMap.notifications;
          } else if (
            label.includes("Appointment") &&
            unreadCountMap.appointments
          ) {
            badge = unreadCountMap.appointments;
          } else if (
            (label.includes("Request") || label === "Requests") &&
            unreadCountMap.requests
          ) {
            badge = unreadCountMap.requests;
          } else if (
            label === "Medical Record" &&
            user?.role === "User" &&
            !user?.hasMedicalRecord
          ) {
            badge = "!";
          }

          return (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative ${
                  isActive
                    ? `${bg} ${color} font-semibold`
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
                      isActive ? `${bg}` : "bg-gray-100 group-hover:bg-gray-200"
                    }`}
                  >
                    <Icon
                      size={15}
                      className={
                        isActive
                          ? color
                          : "text-gray-400 group-hover:text-gray-600"
                      }
                    />
                  </span>
                  <span className="flex-1">{label}</span>

                  {badge && (
                    <span
                      className={`flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                        badge === "!"
                          ? "bg-amber-400 text-white"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User info at bottom */}
      {user && (
        <div className="mt-4 pt-4 border-t border-gray-100 px-2">
          <p className="text-xs font-semibold text-gray-700 truncate">
            {user.firstName ? `${user.firstName} ${user.lastName}` : user.name}
          </p>
          <p className="text-xs text-gray-400 truncate">{user.email}</p>
        </div>
      )}
    </aside>
  );
}
