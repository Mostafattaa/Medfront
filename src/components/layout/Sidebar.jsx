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
    border: "border-red-500/20", 
    dot: "bg-red-500", 
    label: "text-red-400",
    sidebarBg: "bg-[#0f172a]",
    activeBg: "bg-red-500/10",
    activeText: "text-red-500"
  },
  Hospital: {
    border: "border-blue-500/20",
    dot: "bg-blue-500",
    label: "text-blue-400",
    sidebarBg: "bg-[#0f172a]",
    activeBg: "bg-blue-500/10",
    activeText: "text-blue-500"
  },
  Admin: {
    border: "border-purple-500/20",
    dot: "bg-purple-500",
    label: "text-purple-400",
    sidebarBg: "bg-[#0f172a]",
    activeBg: "bg-purple-500/10",
    activeText: "text-purple-500"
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
    <aside className={`w-64 h-full flex flex-col ${accent.sidebarBg} border-r border-slate-800 py-6 px-4 overflow-y-auto transition-all duration-500`}>
      {/* Role badge */}
      <div
        className={`flex items-center gap-2 px-3 py-2.5 mb-8 rounded-2xl border ${accent.border} bg-slate-900/50 backdrop-blur-sm shadow-xl`}
      >
        <span className={`w-2 h-2 rounded-full flex-shrink-0 animate-pulse ${accent.dot}`} />
        <span
          className={`text-[10px] font-black uppercase tracking-widest ${accent.label}`}
        >
          {role} Environment
        </span>
      </div>

      <nav className="flex flex-col gap-1.5 flex-1">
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
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all group relative ${
                  isActive
                    ? `${accent.activeBg} ${accent.activeText}`
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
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
                        : "text-slate-500 group-hover:text-slate-300 transition-colors"
                    }
                  />
                  <span className="flex-1 tracking-tight">{label}</span>

                  {badge && (
                    <span
                      className={`flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[9px] font-black shadow-lg ${
                        badge === "!"
                          ? "bg-amber-500 text-white"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                  
                  {isActive && (
                    <div className={`absolute right-2 w-1.5 h-1.5 rounded-full ${accent.dot} shadow-[0_0_8px_rgba(0,0,0,0.5)]`} />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User info at bottom */}
      {user && (
        <div className="mt-8 pt-6 border-t border-slate-800 px-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 overflow-hidden">
             {user.profilePicture ? (
               <img src={user.profilePicture} className="w-full h-full object-cover" alt="" />
             ) : (
               <RiUserLine size={18} className="text-slate-500" />
             )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black text-slate-200 truncate tracking-tight">
              {user.firstName ? `${user.firstName} ${user.lastName}` : user.name}
            </p>
            <p className="text-[10px] text-slate-500 truncate font-medium">{user.email}</p>
          </div>
        </div>
      )}
    </aside>
  );
}
