
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './DashboardLayout.css';

function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('tenantos_access_token');
    localStorage.removeItem('tenantos_subdomain');
    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">T</div>
          <span>TenantOS</span>
        </div>

        <div className="sidebar-section-title">MAIN MENU</div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink to="/roles" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <span>♙</span> Roles
          </NavLink>

          <NavLink to="/profile" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <span>◉</span> My Profile
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
