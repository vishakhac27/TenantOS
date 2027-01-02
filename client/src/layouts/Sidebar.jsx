
import { NavLink } from "react-router-dom";
import { useBranding } from "../../src/contexts/brandingContext";
import "./Sidebar.css";

const menus = {
  superadmin: [
    "▦:Dashboard:/dashboard",
    "▣:Tenants:/super/tenants",
    "◈:Plans:/super/plans",
    "↻:Subscriptions:/super/subscriptions",
    "₹:Billing:/super/billing",
    "⚙:Settings:/super/settings",
  ],

  admin: [
    "▦:Dashboard:/dashboard",
    "♙:Users:/users",
    "⬡:Roles:/roles",
    "◐:Branding:/branding",
    "₹:Billing:/billing",
    "⚙:Settings:/company-settings",
    "◉:My Profile:/profile",
  ],

  member: [
    "▦:Dashboard:/dashboard",
    "◉:My Profile:/profile",
    "♙:Team:/team",
    "✉:Notifications:/notifications",
    "⚙:Settings:/settings",
  ],
};

export default function Sidebar({ onLogout }) {
  const { branding } = useBranding();

  const user = JSON.parse(
    localStorage.getItem("tenantos_session") || "{}"
  );

  const role = (user.role || "").toLowerCase().replace(/\s+/g, "");
  const currentMenu = menus[role] || [];

  // Super Admin always sees TenantOS branding
  const isSuperAdmin = role === "superadmin";

  const companyName = isSuperAdmin
    ? "TenantOS"
    : branding.companyName || "TenantOS";

  const logoUrl = isSuperAdmin ? "" : branding.logoUrl;

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={`${companyName} logo`}
            className="sidebar-logo"
          />
        ) : (
          <div className="sidebar-logo">
            {companyName.charAt(0).toUpperCase()}
          </div>
        )}

        {companyName}
      </div>

      <p className="sidebar-section-title">
        {role === "superadmin"
          ? "SUPER ADMIN MENU"
          : role === "admin"
          ? "ADMIN MENU"
          : "MEMBER MENU"}
      </p>

      <nav className="sidebar-nav">
        {currentMenu.map((item) => {
          const [icon, label, to] = item.split(":");

          return (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              className="sidebar-link"
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="logout-button"
          onClick={onLogout}
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
