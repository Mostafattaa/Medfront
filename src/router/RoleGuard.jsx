import { Navigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

const ROLE_HOME = { User: "/dashboard", Hospital: "/hospital/dashboard", Admin: "/admin/dashboard" };

export default function RoleGuard({ allowedRoles, children }) {
  const { role } = useAuthStore();
  if (!allowedRoles.includes(role)) return <Navigate to={ROLE_HOME[role] || "/login"} replace />;
  return children;
}
