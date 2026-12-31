
import { Routes, Route, Navigate } from 'react-router-dom';

// Landing page
import Landing from '../pages/Landing';

// Auth pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Registration';

// Dashboard
import Dashboard from '../pages/dashboard/Dashboard';
import DashboardLayout from '../layouts/DashboardLayout';

// RBAC pages
import RolesPage from '../pages/roles/Roles';
import CreateRole from '../pages/roles/CreateRole';
import EditRole from '../pages/roles/EditRoles';

// Other components
import ProtectedRoute from './ProtectedRoute';
import UserProfile from '../pages/profile/UserProfile';

function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes with Sidebar */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>

          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/roles" element={<RolesPage />} />

          <Route path="/roles/create" element={<CreateRole />} />

          <Route path="/roles/:id/edit" element={<EditRole />} />

          <Route path="/profile" element={<UserProfile />} />

        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRouter;
