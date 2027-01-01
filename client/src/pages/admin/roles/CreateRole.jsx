
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateRole.css";
import { ALL_PERMISSIONS } from "../../../../../server/src/config/permissions";
import { createRole } from "../../../services/roleService";

const permissionGroups = [
  ...new Set(ALL_PERMISSIONS.map((p) => p.split(":")[0])),
].map((key) => ({
  category: key[0].toUpperCase() + key.slice(1),
  permissions: ALL_PERMISSIONS.filter((p) => p.startsWith(`${key}:`)).map((id) => {
    const action = id.split(":")[1];
    return {
      id,
      label: `${action[0].toUpperCase()}${action.slice(1)} ${key}`,
    };
  }),
}));

export default function CreateRole() {
  const navigate = useNavigate();

  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const toggle = (id) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const toggleMany = (ids) => {
    setSelected((prev) =>
      ids.every((id) => prev.includes(id))
        ? prev.filter((id) => !ids.includes(id))
        : [...new Set([...prev, ...ids])]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = roleName.trim();

    if (!name) {
      setError("Please enter a role name.");
      return;
    }

    if (selected.length === 0) {
      setError("Please select at least one permission.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await createRole({
        name,
        permissions: selected,
      });

      navigate("/roles");
    } catch (err) {
      console.error("Create role error:", err);
      setError(err.message || "Failed to create role.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cr">
      <form className="cr-wrap" onSubmit={handleSubmit}>
        <button
          type="button"
          className="cr-back"
          onClick={() => navigate("/roles")}
        >
          ← Back to Roles
        </button>

        <h1>Create New <em>Role</em></h1>
        <p className="cr-muted">
          Define a role and assign permissions to control access.
        </p>

        <div className="cr-card">
          <h2>Basic Information</h2>

          <label htmlFor="cr-name">Role Name *</label>
          <input
            id="cr-name"
            className="cr-field"
            value={roleName}
            placeholder="e.g. Sales Manager"
            required
            onChange={(e) => {
              setRoleName(e.target.value);
              setError("");
            }}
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
        </div>

        <div className="cr-card">
          <div className="cr-row">
            <h2>Permissions</h2>
            <span className="cr-pill">
              {selected.length} / {ALL_PERMISSIONS.length} selected
            </span>
          </div>

          <label className="cr-row cr-all">
            Select all permissions
            <input
              type="checkbox"
              checked={selected.length === ALL_PERMISSIONS.length}
              onChange={() => toggleMany(ALL_PERMISSIONS)}
            />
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
                      <input
                        type="checkbox"
                        checked={selected.includes(p.id)}
                        onChange={() => toggle(p.id)}
                      />
                      {p.label}
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <p className="cr-error" role="alert">
            {error}
          </p>
        )}

        <div className="cr-actions">
          <button
            type="button"
            className="cr-btn outline"
            onClick={() => navigate("/roles")}
            disabled={submitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="cr-btn"
            disabled={submitting}
          >
            {submitting ? "Creating..." : "+ Create Role"}
          </button>
        </div>
      </form>
    </div>
  );
}
