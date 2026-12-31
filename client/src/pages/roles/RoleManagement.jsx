import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RolesManagement.css";
import { ALL_PERMISSIONS, DEFAULT_ROLES } from "../../../../server/src/config/permissions";

const KEY = "tenantos_roles";

function loadRoles() {
  const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
  const system = DEFAULT_ROLES.map((role) => {
    const old = saved.find((s) => s.name === role.name);
    return {
      id: `system-${role.name.toLowerCase()}`,
      description: role.name === "Admin" ? "Full system access" : "Standard member access",
      users: old?.users || 0,
      date: "—",
      status: "Active",
      ...role,
      // keep edits made to Member
      ...(role.name === "Member" && old?.permissions
        ? { permissions: old.permissions, description: old.description }
        : {}),
    };
  });
  // Keep custom roles; drop the old demo roles (ids 1-6)
  const custom = saved.filter(
    (r) => !system.some((s) => s.name === r.name) && !(Number(r.id) >= 1 && Number(r.id) <= 6)
  );
  const roles = [...system, ...custom];
  localStorage.setItem(KEY, JSON.stringify(roles));
  return roles;
}

export default function RoleManagement() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState(loadRoles);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);

  const handleDelete = (role) => {
    if (role.isSystem) return alert("System roles cannot be deleted.");
    if (Number(role.users) > 0)
      return alert(`Cannot delete ${role.name} because ${role.users} users are assigned to this role.`);
    if (!window.confirm(`Are you sure you want to delete ${role.name}?`)) return;
    const updated = roles.filter((r) => String(r.id) !== String(role.id));
    localStorage.setItem(KEY, JSON.stringify(updated));
    setRoles(updated);
  };

  const q = search.toLowerCase();
  const filtered = roles.filter(
    (r) =>
      (r.name.toLowerCase().includes(q) || (r.description || "").toLowerCase().includes(q)) &&
      (status === "All" || r.status === status)
  );
  const stats = [
    ["⬡", "Total Roles", roles.length],
    ["♙", "Assigned Users", roles.reduce((t, r) => t + Number(r.users || 0), 0)],
    ["◷", "Pending Reviews", roles.filter((r) => r.status === "Pending").length],
  ];

  return (
    <div className="rm">
      <div className="rm-head">
        <div>
          <span className="rm-pill">Access Control</span>
          <h1>Roles &amp; <em>Permissions</em></h1>
          <p>Manage access control and user roles across your organization.</p>
        </div>
        <button className="rm-btn" onClick={() => navigate("/roles/create")}>+ Create Role</button>
      </div>

      <div className="rm-stats">
        {stats.map(([icon, label, value]) => (
          <div className="rm-card" key={label}>
            <i>{icon}</i><p>{label}</p><strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="rm-panel">
        <div className="rm-tools">
          <h2>All Roles</h2>
          <input placeholder="Search roles..." aria-label="Search roles" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="All">All Statuses</option>
            <option>Active</option>
            <option>Pending</option>
            <option>Terminated</option>
          </select>
        </div>

        <div className="rm-scroll">
          <table>
            <thead>
              <tr>{["Role Name", "Description", "Users", "Created At", "Status", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((role) => (
                <tr key={role.id}>
                  <td><b>{role.name}</b>{role.isSystem && <small> · System</small>}</td>
                  <td>{role.description}</td>
                  <td>{role.users}</td>
                  <td>{role.date}</td>
                  <td><span className={`rm-status ${(role.status || "").toLowerCase()}`}>{role.status}</span></td>
                  <td className="rm-actions">
                    <button onClick={() => setSelected(role)}>View</button>
                    {role.name !== "Admin" && (
                      <button onClick={() => navigate(`/roles/${role.id}/edit`)}>Edit</button>
                    )}
                    {!role.isSystem && (
                      <button className="danger" onClick={() => handleDelete(role)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="6">No roles found.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="rm-count">Showing {filtered.length} of {roles.length} roles</p>
      </div>

      {selected && (
        <div className="rm-overlay">
          <div className="rm-modal" role="dialog" aria-modal="true">
            <h2>Role Details</h2>
            {[
              ["Role Name", selected.name],
              ["Description", selected.description || "No description available"],
              ["Assigned Users", selected.users],
              ["Created At", selected.date],
              ["Status", selected.status],
              ["Permissions", selected.permissions?.filter((p) => ALL_PERMISSIONS.includes(p)).join(", ") || "No permissions added"],
            ].map(([label, value]) => (
              <p key={label}><small>{label}</small>{value}</p>
            ))}
            <button className="rm-btn" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}