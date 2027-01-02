
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./CreateRole.css";
import { ALL_PERMISSIONS } from "../../../../../server/src/config/permissions";
import {
  getRoleById,
  updateRole,
} from "../../../services/roleService.js";

const permissionGroups = [
  ...new Set(ALL_PERMISSIONS.map((p) => p.split(":")[0])),
].map((key) => ({
  category: key[0].toUpperCase() + key.slice(1),
  permissions: ALL_PERMISSIONS
    .filter((p) => p.startsWith(`${key}:`))
    .map((id) => {
      const action = id.split(":")[1];
      return {
        id,
        label: `${action[0].toUpperCase()}${action.slice(1)} ${key}`,
      };
    }),
}));

export default function EditRole() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [roleName, setRoleName] = useState("");
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load existing role details
  useEffect(() => {
    const fetchRole = async () => {
      try {
        setLoading(true);
        setError("");

        const role = await getRoleById(id);

        setRoleName(role.name || "");
        setSelected(role.permissions || []);
      } catch (err) {
        console.error("Failed to load role:", err);
        setError(err.message || "Unable to load role.");
      } finally {
        setLoading(false);
      }
    };

    fetchRole();
  }, [id]);

  const toggle = (permission) => {
    setSelected((previous) =>
      previous.includes(permission)
        ? previous.filter((item) => item !== permission)
        : [...previous, permission]
    );
  };

  const toggleMany = (ids) => {
    setSelected((previous) =>
      ids.every((item) => previous.includes(item))
        ? previous.filter((item) => !ids.includes(item))
        : [...new Set([...previous, ...ids])]
    );
  };

  // Save updated role
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = roleName.trim();

    if (name.length < 2 || name.length > 40) {
      setError("Role name must be between 2 and 40 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await updateRole(id, {
        name,
        permissions: selected,
      });

      navigate("/roles");
    } catch (err) {
      console.error("Failed to update role:", err);
      setError(err.message || "Failed to update role.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="cr"><p>Loading role details...</p></div>;
  }

  if (error && !roleName) {
    return (
      <div className="cr">
        <p className="cr-error">{error}</p>
        <button
          type="button"
          className="cr-btn outline"
          onClick={() => navigate("/roles")}
        >
          Back to Roles
        </button>
      </div>
    );
  }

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

        <h1>Edit <em>Role</em></h1>
        <p className="cr-muted">
          Update the role details and assigned permissions.
        </p>

        <div className="cr-card">
          <h2>Basic Information</h2>

          <label htmlFor="cr-name">Role Name *</label>
          <input
            id="cr-name"
            className="cr-field"
            value={roleName}
            placeholder="e.g. Sales Manager"
            onChange={(e) => {
              setRoleName(e.target.value);
              setError("");
            }}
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
              checked={ALL_PERMISSIONS.every((p) =>
                selected.includes(p)
              )}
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
                    checked={ids.every((item) =>
                      selected.includes(item)
                    )}
                    onChange={() => toggleMany(ids)}
                  />
                </label>

                <div className="cr-grid">
                  {group.permissions.map((permission) => (
                    <label key={permission.id}>
                      <input
                        type="checkbox"
                        checked={selected.includes(permission.id)}
                        onChange={() => toggle(permission.id)}
                      />
                      {permission.label}
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {error && <p className="cr-error" role="alert">{error}</p>}

        <div className="cr-actions">
          <button
            type="button"
            className="cr-btn outline"
            onClick={() => navigate("/roles")}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="cr-btn"
            disabled={saving}
          >
            {saving ? "Updating..." : "Update Role"}
          </button>
        </div>
      </form>
    </div>
  );
}
