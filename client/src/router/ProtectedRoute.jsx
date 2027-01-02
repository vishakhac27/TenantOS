
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({ role }) {
  const user = JSON.parse(
    localStorage.getItem("tenantos_session") || "null"
  );

  const isSuperAdmin = user?.role === "superadmin";
  const isTenantUser = Boolean(
    localStorage.getItem("tenantos_access_token")
  );

  const hasPlatformToken = Boolean(
    localStorage.getItem("tenantos_platform_access_token")
  );

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Super Admin authentication check
  if (isSuperAdmin && !hasPlatformToken) {
    localStorage.removeItem("tenantos_session");
    return <Navigate to="/login" replace />;
  }

  // Tenant authentication check
  if (!isSuperAdmin && !isTenantUser) {
    localStorage.removeItem("tenantos_session");
    return <Navigate to="/login" replace />;
  }

  const userRole = (user.role || "")
    .toLowerCase()
    .replace(/\s+/g, "");

  if (role && userRole !== role) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
