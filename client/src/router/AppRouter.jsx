
import { Routes, Route, Navigate } from "react-router-dom";

import Landing from "../pages/Landing";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Registration";
import Dashboard from "../pages/dashboard/Dashboard";
import DashboardLayout from "../layouts/DashboardLayout";

import RolesPage from "../pages/admin/roles/RoleManagement";
import CreateRole from "../pages/admin/roles/CreateRole";
import EditRole from "../pages/admin/roles/EditRoles";

import ProtectedRoute from "./ProtectedRoute";

import SuperDashboard from "../pages/superAdmin/SuperDashboard";
import Tenants from "../pages/superAdmin/Tenants";
import Plans from "../pages/superAdmin/Plans";
import Subscriptions from "../pages/superAdmin/Subscriptions";
import SuperBilling from "../pages/superAdmin/SuperBilling";
import SuperSettings from "../pages/superAdmin/SuperSetting";

import Users from "../pages/admin/User";
import Branding from "../pages/admin/Branding";
import TenantBilling from "../pages/admin/TenantBilling";
import CompanySettings from "../pages/admin/CompanySettings";

import MemberDashboard from "../pages/member/MemberDashboard";
import Team from "../pages/member/Team";
import Notifications from "../pages/member/Notifications";
import Preferences from "../pages/member/Preferences";

import MyProfile from "../pages/profile/UserProfile";

function Home() {
  const session = JSON.parse(
    localStorage.getItem("tenantos_session") || "{}"
  );

  const role = (session.role || "")
    .toLowerCase()
    .replace(/\s+/g, "");

  if (role === "superadmin") return <SuperDashboard />;
  if (role === "admin") return <Dashboard />;

  return <MemberDashboard />;
}

const pages = (list) =>
  list.map(([path, element]) => (
    <Route key={path} path={path} element={element} />
  ));

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>

          <Route path="/dashboard" element={<Home />} />

          {/* Super Admin Routes */}
          <Route element={<ProtectedRoute role="superadmin" />}>
            {pages([
              ["/super/tenants", <Tenants />],
              ["/super/plans", <Plans />],
              ["/super/subscriptions", <Subscriptions />],
              ["/super/billing", <SuperBilling />],
              ["/super/settings", <SuperSettings />],
            ])}
          </Route>

          {/* Tenant Admin Routes */}
          <Route element={<ProtectedRoute role="admin" />}>
            {pages([
              ["/users", <Users />],
              ["/roles", <RolesPage />],
              ["/roles/create", <CreateRole />],
              ["/roles/:id/edit", <EditRole />],
              ["/branding", <Branding />],
              ["/billing", <TenantBilling />],
              ["/company-settings", <CompanySettings />],
            ])}
          </Route>

        
{/* Profile Route - Admin and Member */}
<Route path="/profile" element={<MyProfile />} />

{/* Member Routes */}
<Route element={<ProtectedRoute role="member" />}>
  {pages([
    ["/team", <Team />],
    ["/notifications", <Notifications />],
    ["/settings", <Preferences />],
  ])}
</Route>


        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
