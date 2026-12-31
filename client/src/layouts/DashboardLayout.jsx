
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import './DashboardLayout.css';

function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('tenantos_access_token');
    localStorage.removeItem('tenantos_subdomain');
    localStorage.removeItem('tenantos_session');

    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <Sidebar onLogout={handleLogout} />

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
