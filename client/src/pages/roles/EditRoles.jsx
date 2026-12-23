import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
const loadRoles = () => JSON.parse(localStorage.getItem("tenantos_roles") || "[]");

export default function EditRoles() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [role] = useState(() => loadRoles().find((r) => String(r.id) === id));
  const [name, setName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.description || "");
  const [selected, setSelected] = useState(role?.permissions || []);
  const [error, setError] = useState("");

  const toggle = (value) =>
    setSelected((prev) => (prev.includes(value) ? prev.filter((x) => x !== value) : [...prev, value]));

  const allSelected = allPermissions.every((p) => selected.includes(p));

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError("Please enter a role name.");

    const roles = loadRoles();
    if (roles.some((r) => String(r.id) !== id && r.name.toLowerCase() === trimmed.toLowerCase()))
      return setError("A role with this name already exists.");

    const updated = roles.map((r) =>
      String(r.id) === id
        ? { ...r, name: trimmed, description: description.trim(), permissions: selected }
        : r
    );
    localStorage.setItem("tenantos_roles", JSON.stringify(updated));
    navigate("/roles");
  };

  if (!role) {
    return (
      <div className="cr">
        <div className="cr-wrap">
          <h1>Role not found</h1>
          <p className="cr-muted">This role could not be found in saved roles.</p>
          <button className="cr-btn" onClick={() => navigate("/roles")}>Back to Roles</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cr">
      <form className="cr-wrap" onSubmit={handleSave}>
        <button type="button" className="cr-back" onClick={() => navigate("/roles")}>← Back to Roles</button>
        <h1>Edit <em>Role</em></h1>
        <p className="cr-muted">Update role information and manage its permissions.</p>

        <div className="cr-card">
          <h2>Basic Information</h2>
          <label htmlFor="er-name">Role Name *</label>
          <input
            id="er-name"
            className="cr-field"
            value={name}
            placeholder="Enter role name"
            onChange={(e) => { setName(e.target.value); setError(""); }}
          />
          <label htmlFor="er-desc">Description</label>
          <textarea
            id="er-desc"
            className="cr-field"
            rows="3"
            value={description}
            placeholder="Describe this role"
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
            <input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? [] : allPermissions)} />
          </label>

          {permissionGroups.map((group) => (
            <div className="cr-group" key={group.category}>
              <div className="cr-title">{group.category}</div>
              <div className="cr-grid">
                {group.permissions.map((p) => (
                  <label key={p.id}>
                    <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                    {p.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="cr-actions">
          <button type="button" className="cr-btn outline" onClick={() => navigate("/roles")}>Cancel</button>
          <button type="submit" className="cr-btn">Save Changes</button>
        </div>
      </form>
    </div>
  );
}