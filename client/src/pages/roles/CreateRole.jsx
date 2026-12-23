import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateRole.css";

const permissionGroups = [
  ["Dashboard", "dashboard", ["view:View Dashboard"]],
  ["Users", "users", ["view:View Users", "create:Create Users", "edit:Edit Users", "delete:Delete Users"]],
  ["Roles & Permissions", "roles", ["view:View Roles", "create:Create Roles", "edit:Edit Roles", "delete:Delete Roles"]],
  ["Audit Logs", "audit", ["view:View Audit Logs", "export:Export Audit Logs"]],
  ["Settings", "settings", ["view:View Settings", "edit:Edit Settings"]],
].map(([category, key, items]) => ({
  category,
  permissions: items.map((item) => {
    const [action, label] = item.split(":");
    return { id: `${key}.${action}`, label };
  }),
}));

const allPermissions = permissionGroups.flatMap((g) => g.permissions.map((p) => p.id));
const defaultRoleNames = ["Admin", "Sales Manager", "Contractor", "Worker", "Finance Admin", "Team Lead"];

export default function CreateRole() {
  const navigate = useNavigate();
  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleMany = (ids) =>
    setSelected((prev) =>
      ids.every((id) => prev.includes(id))
        ? prev.filter((id) => !ids.includes(id))
        : [...new Set([...prev, ...ids])]
    );

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = roleName.trim();
    if (!name) return setError("Please enter a role name.");

    const existing = JSON.parse(localStorage.getItem("tenantos_roles") || "[]");
    const names = [...defaultRoleNames, ...existing.map((r) => r.name)];
    if (names.some((n) => n.toLowerCase() === name.toLowerCase()))
      return setError("A role with this name already exists.");

    const newRole = {
      id: Date.now(),
      name,
      description: description.trim(),
      users: 0,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      status: "Active",
      permissions: selected,
    };
    localStorage.setItem("tenantos_roles", JSON.stringify([...existing, newRole]));
    navigate("/roles");
  };

  return (
    <div className="cr">
      <form className="cr-wrap" onSubmit={handleSubmit}>
        <button type="button" className="cr-back" onClick={() => navigate("/roles")}>← Back to Roles</button>
        <h1>Create New <em>Role</em></h1>
        <p className="cr-muted">Define a role and assign permissions to control access.</p>

        <div className="cr-card">
          <h2>Basic Information</h2>
          <label htmlFor="cr-name">Role Name *</label>
          <input
            id="cr-name"
            className="cr-field"
            value={roleName}
            placeholder="e.g. Sales Manager"
            onChange={(e) => { setRoleName(e.target.value); setError(""); }}
          />
          <label htmlFor="cr-desc">Description</label>
          <textarea
            id="cr-desc"
            className="cr-field"
            rows="3"
            value={description}
            placeholder="Describe the responsibilities of this role..."
            onChange={(e) => setDescription(e.target.value)}
          />
          {error && <p className="cr-error" role="alert">{error}</p>}
        </div>

        <div className="cr-card">
          <div className="cr-row">
            <h2>Permissions</h2>
            <span className="cr-pill">{selected.length} / {allPermissions.length} selected</span>
          </div>
          <label className="cr-row cr-all">
            Select all permissions
            <input type="checkbox" checked={selected.length === allPermissions.length} onChange={() => toggleMany(allPermissions)} />
          </label>

          {permissionGroups.map((group) => {
            const ids = group.permissions.map((p) => p.id);
            return (
              <div className="cr-group" key={group.category}>
                <label className="cr-row cr-title">
                  {group.category}
                  <input
                    type="checkbox"
                    aria-label={`Select all ${group.category}`}
                    checked={ids.every((id) => selected.includes(id))}
                    onChange={() => toggleMany(ids)}
                  />
                </label>
                <div className="cr-grid">
                  {group.permissions.map((p) => (
                    <label key={p.id}>
                      <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                      {p.label}
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="cr-actions">
          <button type="button" className="cr-btn outline" onClick={() => navigate("/roles")}>Cancel</button>
          <button type="submit" className="cr-btn">+ Create Role</button>
        </div>
      </form>
    </div>
  );
}