import { Routes, Route, Navigate } from 'react-router-dom';
import { useDb, selectors } from './store.js';
import Landing from './pages/Landing.jsx';
import FeaturePage from './pages/FeaturePage.jsx';
import Register from './pages/Register.jsx';
import Login from './pages/Login.jsx';
import AppLayout from './components/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Notifications from './pages/Notifications.jsx';
import People from './pages/People.jsx';
import Profile from './pages/Profile.jsx';
import Org from './pages/Org.jsx';
import Attendance from './pages/Attendance.jsx';
import Leave from './pages/Leave.jsx';
import LeaveDetail from './pages/LeaveDetail.jsx';
import Payroll from './pages/Payroll.jsx';
import Payslip from './pages/Payslip.jsx';
import Expenses from './pages/Expenses.jsx';
import ExpenseDetail from './pages/ExpenseDetail.jsx';
import Recruitment from './pages/Recruitment.jsx';
import JobPipeline from './pages/JobPipeline.jsx';
import CandidateDetail from './pages/CandidateDetail.jsx';
import Performance from './pages/Performance.jsx';
import GoalDetail from './pages/GoalDetail.jsx';
import Helpdesk from './pages/Helpdesk.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import Documents from './pages/Documents.jsx';
import DocumentDetail from './pages/DocumentDetail.jsx';
import Company from './pages/Company.jsx';
import NewsDetail from './pages/NewsDetail.jsx';
import Reports from './pages/Reports.jsx';
import Team from './pages/Team.jsx';
import Integrations, { IntegrationDetail } from './pages/Integrations.jsx';
import Audit from './pages/Audit.jsx';
import Settings from './pages/Settings.jsx';
import Admin, { TenantDetail, Activity } from './pages/Admin.jsx';

function Protected({ children, superadmin = false }) {
  const user = selectors.sessionUser(useDb());
  if (!user) return <Navigate to="/login" replace />;
  if (superadmin && user.role !== 'superadmin') return <Navigate to="/app" replace />;
  if (!superadmin && user.role === 'superadmin') return <Navigate to="/admin" replace />;
  return children;
}
// module guard: hides a module that is switched off for this tenant
function Feature({ flag, children }) {
  const t = selectors.sessionTenant(useDb());
  return t?.config.features[flag] ? children : <Navigate to="/app" replace />;
}
// HR-admin-only pages
function AdminOnly({ flag, children }) {
  const db = useDb(); const u = selectors.sessionUser(db); const t = selectors.sessionTenant(db);
  if (u?.role !== 'admin' || (flag && !t?.config.features[flag])) return <Navigate to="/app" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/features/:slug" element={<FeaturePage />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<Protected><AppLayout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="people" element={<People />} />
        <Route path="people/:id" element={<Profile />} />
        <Route path="org" element={<Org />} />
        <Route path="company" element={<Company />} />
        <Route path="company/news/:id" element={<NewsDetail />} />
        <Route path="attendance" element={<Feature flag="attendance"><Attendance /></Feature>} />
        <Route path="leave" element={<Feature flag="leave"><Leave /></Feature>} />
        <Route path="leave/:id" element={<Feature flag="leave"><LeaveDetail /></Feature>} />
        <Route path="payroll" element={<Feature flag="payroll"><Payroll /></Feature>} />
        <Route path="payroll/:empId/:month" element={<Feature flag="payroll"><Payslip /></Feature>} />
        <Route path="expenses" element={<Feature flag="expenses"><Expenses /></Feature>} />
        <Route path="expenses/:id" element={<Feature flag="expenses"><ExpenseDetail /></Feature>} />
        <Route path="recruitment" element={<AdminOnly flag="recruitment"><Recruitment /></AdminOnly>} />
        <Route path="recruitment/jobs/:id" element={<AdminOnly flag="recruitment"><JobPipeline /></AdminOnly>} />
        <Route path="recruitment/candidates/:id" element={<AdminOnly flag="recruitment"><CandidateDetail /></AdminOnly>} />
        <Route path="performance" element={<Feature flag="performance"><Performance /></Feature>} />
        <Route path="performance/:id" element={<Feature flag="performance"><GoalDetail /></Feature>} />
        <Route path="helpdesk" element={<Feature flag="helpdesk"><Helpdesk /></Feature>} />
        <Route path="helpdesk/:id" element={<Feature flag="helpdesk"><TicketDetail /></Feature>} />
        <Route path="documents" element={<Documents />} />
        <Route path="documents/:id" element={<DocumentDetail />} />
        <Route path="reports" element={<AdminOnly><Reports /></AdminOnly>} />
        <Route path="team" element={<AdminOnly><Team /></AdminOnly>} />
        <Route path="integrations" element={<AdminOnly><Integrations /></AdminOnly>} />
        <Route path="integrations/:key" element={<AdminOnly><IntegrationDetail /></AdminOnly>} />
        <Route path="audit" element={<AdminOnly><Audit /></AdminOnly>} />
        <Route path="settings" element={<AdminOnly><Settings /></AdminOnly>} />
        <Route path="subscription" element={<Navigate to="/app" replace />} />
      </Route>
      <Route path="/admin" element={<Protected superadmin><AppLayout admin /></Protected>}>
        <Route index element={<Admin />} />
        <Route path="tenants/:id" element={<TenantDetail />} />
        <Route path="activity" element={<Activity />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
