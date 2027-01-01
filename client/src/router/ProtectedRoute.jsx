
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({ role }) {
  const user = JSON.parse(
    localStorage.getItem("tenantos_session") || "null"
  );

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = (user.role || "").toLowerCase().replace(/\s+/g, "");

  if (role && userRole !== role) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
