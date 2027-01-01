
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RolesManagement.css";
import { ALL_PERMISSIONS } from "../../../../../server/src/config/permissions";
import {
  getAllRoles,
  deleteRole,
} from "../../../services/roleService";

export default function RoleManagement() {
  const navigate = useNavigate();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllRoles();
      setRoles(data);
    } catch (err) {
      console.error("Roles API error:", err);
      setError(err.message || "Failed to load roles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleDelete = async (role) => {
    if (role.isSystem) {
      return alert("System roles cannot be deleted.");
    }

    if (role.userCount > 0) {
      return alert(
        `Cannot delete ${role.name} because ${role.userCount} users are assigned.`
      );
    }

    if (!window.confirm(`Are you sure you want to delete ${role.name}?`)) {
      return;
    }

    try {
      await deleteRole(role.id);
      setRoles((previous) =>
        previous.filter((r) => r.id !== role.id)
      );
    } catch (err) {
      alert(err.message || "Failed to delete role");
    }
  };

  const q = search.toLowerCase();

  const filtered = roles.filter((role) =>
    role.name.toLowerCase().includes(q)
  );

  const stats = [
    ["⬡", "Total Roles", roles.length],
    [
      "♙",
      "Assigned Users",
      roles.reduce((total, role) => total + (role.userCount || 0), 0),
    ],
    ["◈", "System Roles", roles.filter((r) => r.isSystem).length],
  ];

  return (
    <div className="rm">
      <div className="rm-head">
        <div>
          <span className="rm-pill">Access Control</span>
          <h1>Roles &amp; <em>Permissions</em></h1>
          <p>Manage access control and user roles across your organization.</p>
        </div>

        <button
          className="rm-btn"
          onClick={() => navigate("/roles/create")}
        >
          + Create Role
        </button>
      </div>

      <div className="rm-stats">
        {stats.map(([icon, label, value]) => (
          <div className="rm-card" key={label}>
            <i>{icon}</i>
            <p>{label}</p>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="rm-panel">
        <div className="rm-tools">
          <h2>All Roles</h2>

          <input
            placeholder="Search roles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="rm-scroll">
          {loading ? (
            <p>Loading roles...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Role Name</th>
                  <th>Type</th>
                  <th>Users</th>
                  <th>Permissions</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((role) => (
                  <tr key={role.id}>
                    <td>
                      <b>{role.name}</b>
                    </td>

                    <td>
                      {role.isSystem ? "System" : "Custom"}
                    </td>

                    <td>{role.userCount || 0}</td>

                    <td>
                      {role.permissions?.length || 0}
                    </td>

                    <td className="rm-actions">
                      <button onClick={() => setSelected(role)}>
                        View
                      </button>

                      {!role.isSystem && (
                        <>
                          <button
                            onClick={() =>
                              navigate(`/roles/${role.id}/edit`)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="danger"
                            onClick={() => handleDelete(role)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}

                {!filtered.length && (
                  <tr>
                    <td colSpan="5">No roles found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <p className="rm-count">
          Showing {filtered.length} of {roles.length} roles
        </p>
      </div>

      {selected && (
        <div className="rm-overlay">
          <div className="rm-modal" role="dialog" aria-modal="true">
            <h2>Role Details</h2>

            <p><small>Role Name</small>{selected.name}</p>
            <p><small>Role Type</small>{selected.isSystem ? "System" : "Custom"}</p>
            <p><small>Assigned Users</small>{selected.userCount || 0}</p>

            <p>
              <small>Permissions</small>
              {selected.permissions
                ?.filter((p) => p === "*" || ALL_PERMISSIONS.includes(p))
                .join(", ") || "No permissions added"}
            </p>

            <button
              className="rm-btn"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
