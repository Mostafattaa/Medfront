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
  RiChatHeartFill,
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
  RiLockPasswordLine,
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
    icon: RiChatHeartFill,
    label: "AI Assistant",
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    to: "/change-password",
    icon: RiLockPasswordLine,
    label: "Change Password",
    color: "text-slate-600",
    bg: "bg-slate-100",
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
    to: "/hospital/blood-board",
    icon: RiDropLine,
    label: "Blood Board",
    color: "text-red-600",
    bg: "bg-red-50",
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
  {
    to: "/hospital/change-password",
    icon: RiLockPasswordLine,
    label: "Change Password",
    color: "text-slate-600",
    bg: "bg-slate-100",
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
  {
    to: "/admin/change-password",
    icon: RiLockPasswordLine,
    label: "Change Password",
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
    dot: "bg-red-400", 
    label: "text-red-500",
    sidebarBg: "bg-[#FFF8F8]",
    text: "text-slate-500",
    activeBg: "bg-red-50",
    activeText: "text-red-600",
    iconColor: "text-red-400"
  },
  Hospital: {
    border: "border-blue-100",
    dot: "bg-blue-400",
    label: "text-blue-500",
    sidebarBg: "bg-[#F0F9FF]",
    text: "text-slate-500",
    activeBg: "bg-blue-50",
    activeText: "text-blue-600",
    iconColor: "text-blue-400"
  },
  Admin: {
    border: "border-purple-100",
    dot: "bg-purple-400",
    label: "text-purple-500",
    sidebarBg: "bg-[#F7F6FF]",
    text: "text-slate-500",
    activeBg: "bg-purple-50",
    activeText: "text-purple-600",
    iconColor: "text-purple-400"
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
    <aside className={`w-64 h-full flex flex-col ${accent.sidebarBg} border-r border-slate-100 py-6 px-4 overflow-y-auto transition-all duration-700`}>
      {/* Role badge */}
      <div
        className={`flex items-center gap-2 px-3 py-2.5 mb-8 rounded-2xl border ${accent.border} bg-white shadow-sm`}
      >
        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${accent.dot}`} />
        <span
          className={`text-[10px] font-bold uppercase tracking-widest ${accent.label}`}
        >
          {role} Portal
        </span>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {links.map(({ to, icon: Icon, label }) => {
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
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all group relative ${
                  isActive
                    ? `${accent.activeBg} ${accent.activeText}`
                    : "text-slate-400 hover:bg-white hover:text-slate-800"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={
                      isActive
                        ? accent.activeText
                        : "text-slate-300 group-hover:text-slate-500 transition-colors"
                    }
                  />
                  <span className="flex-1 tracking-tight">{label}</span>

                  {badge && (
                    <span
                      className={`flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[9px] font-bold ${
                        badge === "!"
                          ? "bg-amber-400 text-white"
                          : "bg-red-400 text-white shadow-sm"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                  
                  {isActive && (
                    <div className={`absolute left-0 w-1 h-4 rounded-r-full ${accent.dot}`} />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User info at bottom */}
      {user && (
        <div className="mt-8 pt-6 border-t border-slate-100 px-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center border border-slate-100 overflow-hidden shadow-sm">
             {user.profilePicture ? (
               <img src={user.profilePicture} className="w-full h-full object-cover" alt="" />
             ) : (
               <RiUserLine size={18} className="text-slate-300" />
             )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-700 truncate tracking-tight">
              {user.firstName ? `${user.firstName} ${user.lastName}` : user.name}
            </p>
            <p className="text-[10px] text-slate-400 truncate font-semibold uppercase tracking-tight">{role}</p>
          </div>
        </div>
      )}
    </aside>
  );
}
