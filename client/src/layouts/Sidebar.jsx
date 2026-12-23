
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar({ onLogout }) {
  return (
    <aside className="as">
      <div className="as-brand"><span>◆</span> TenantOS</div>
      <div className="as-menu">
        <NavLink to="/dashboard">▦ Dashboard</NavLink>
        <NavLink to="/roles">⬡ Roles &amp; Permissions</NavLink>
      </div>
      <button type="button" onClick={onLogout}>Log out</button>
    </aside>
  );
}