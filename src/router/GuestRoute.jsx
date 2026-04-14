import { Navigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

const ROLE_HOME = { User: "/dashboard", Hospital: "/hospital/dashboard", Admin: "/admin/dashboard" };

export default function GuestRoute({ children }) {
  const { accessToken, role } = useAuthStore();
  if (accessToken) return <Navigate to={ROLE_HOME[role] || "/dashboard"} replace />;
  return children;
}
