
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar({ onLogout }) {
  const user = JSON.parse(
    localStorage.getItem("tenantos_session") || "null"
  );

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">T</div>
        TenantOS
      </div>

      <p className="sidebar-section-title">MAIN MENU</p>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <span>▦</span> Dashboard
        </NavLink>

        {user?.role === "admin" && (
          <NavLink
            to="/roles"
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span>⬡</span> Roles
          </NavLink>
        )}

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <span>◉</span> My Profile
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="logout-button"
          onClick={onLogout}
        >
          <span>⏻</span> Log out
        </button>
      </div>
    </aside>
  );
}
