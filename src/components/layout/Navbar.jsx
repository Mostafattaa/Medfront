import { useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  RiBellLine,
  RiUserLine,
  RiLogoutBoxLine,
  RiMenuLine,
  RiCloseLine,
  RiDashboardLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import useAuthStore from "../../store/authStore";
import useNotificationStore from "../../store/notificationStore";
import useNotifications from "../../hooks/useNotifications";
import { logoutUser, logoutHospital } from "../../api/auth.api";
import toast from "react-hot-toast";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "How It Works", to: "/how-it-works" },
  { label: "Blood Finder", to: "/blood-finder" },
];

// Pages with their own full-screen layout — hide the global Navbar here
const HIDE_NAV_PATHS = new Set([
  "/login",
  "/register",
  "/register/hospital",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
]);

const Navbar = () => {
  const { user, role, clearAuth, accessToken } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useNotifications();

  // Hide global navbar on auth pages that have their own branded layout
  if (HIDE_NAV_PATHS.has(location.pathname)) return null;


  const handleLogout = async () => {
    try {
      if (role === "Hospital") await logoutHospital();
      else await logoutUser();
    } catch (err) {
      console.error("Logout failed:", err);
    }
    clearAuth();
    navigate("/login");
    toast.success("Logged out successfully");
    setDropdownOpen(false);
  };

  const name = user?.firstName
    ? `${user.firstName} ${user.lastName}`
    : user?.name || "User";

  const notifPath =
    role === "Hospital" ? "/hospital/notifications" : "/notifications";
  const dashPath =
    role === "Hospital"
      ? "/hospital/dashboard"
      : role === "Admin"
        ? "/admin/dashboard"
        : "/dashboard";
  const profilePath =
    role === "Hospital"
      ? "/hospital/profile"
      : role === "Admin"
        ? "/admin/profile"
        : "/profile";
  const isGuest = !accessToken;

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 md:px-8 sticky top-0 z-50 shadow-sm">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 flex-shrink-0">
        <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
          <MdBloodtype size={20} className="text-red-600" />
        </div>
        <span className="text-lg font-black tracking-tight">
          <span className="text-red-600">Med</span>
          <span className="text-gray-800">Bridge</span>
        </span>
      </Link>

      {/* Center nav links — always shown on desktop */}
      <nav className="hidden md:flex items-center gap-1">
        {NAV_LINKS.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? "text-red-600 bg-red-50"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {isGuest ? (
          <>
            <Link
              to="/login"
              className="hidden sm:block text-gray-600 font-semibold text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-red-600 text-white font-bold text-sm px-4 py-2 rounded-xl hover:bg-red-700 transition shadow-sm"
            >
              Register
            </Link>
          </>
        ) : (
          <>
            {/* Notification bell */}
            <Link
              to={notifPath}
              className="relative p-2 rounded-lg hover:bg-gray-50 transition"
            >
              <RiBellLine size={20} className="text-gray-500" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            {/* Avatar dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-50 transition"
              >
                <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <RiUserLine size={16} className="text-white" />
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">
                    {name}
                  </p>
                  <p className="text-xs text-gray-400 leading-tight">{role}</p>
                </div>
              </button>

              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 top-12 bg-white rounded-xl shadow-lg border border-gray-100 w-48 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-50 mb-1">
                      <p className="text-xs font-bold text-gray-800">{name}</p>
                      <p className="text-xs text-gray-400">{role}</p>
                    </div>
                    <Link
                      to={dashPath}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <RiDashboardLine size={15} /> Dashboard
                    </Link>
                    <Link
                      to={profilePath}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <RiUserLine size={15} /> Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left transition"
                    >
                      <RiLogoutBoxLine size={15} /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* Mobile nav menu toggle — always */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-50 transition"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? (
            <RiCloseLine size={20} className="text-gray-600" />
          ) : (
            <RiMenuLine size={20} className="text-gray-600" />
          )}
        </button>
      </div>

      {/* Mobile nav dropdown */}
      {mobileOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white border-b border-gray-100 shadow-md px-4 py-3 flex flex-col gap-1 md:hidden z-50">
          {NAV_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-50 transition"
            >
              {label}
            </Link>
          ))}
          {isGuest && (
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition"
            >
              Login
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
