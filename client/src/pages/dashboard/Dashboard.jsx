
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";
import "./Dashboard.css";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState({
    statistics: {
      totalRoles: 0,
      systemRoles: 0,
      customRoles: 0,
      totalUsers: 0,
      activeUsers: 0,
      disabledUsers: 0,
    },
    usersByRole: [],
    recentRoles: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest("/workspace/dashboard");

        // Support both direct and nested API response structures.
        const data = response?.data?.data || response?.data || {};

        setDashboard({
          statistics: {
            totalRoles: Number(data.statistics?.totalRoles || 0),
            systemRoles: Number(data.statistics?.systemRoles || 0),
            customRoles: Number(data.statistics?.customRoles || 0),
            totalUsers: Number(data.statistics?.totalUsers || 0),
            activeUsers: Number(data.statistics?.activeUsers || 0),
            disabledUsers: Number(data.statistics?.disabledUsers || 0),
          },
          usersByRole: Array.isArray(data.usersByRole)
            ? data.usersByRole
            : [],
          recentRoles: Array.isArray(data.recentRoles)
            ? data.recentRoles
            : [],
        });
      } catch (err) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const { statistics, usersByRole, recentRoles } = dashboard;

  const top = Math.max(
    1,
    ...usersByRole.map((role) => Number(role.users || 0))
  );

  const stats = [
    ["Total Roles", statistics.totalRoles, "All defined roles"],
    ["Total Users", statistics.totalUsers, "Across your workspace"],
    ["System Roles", statistics.systemRoles, "Default system roles"],
    ["Custom Roles", statistics.customRoles, "Created by your team"],
  ];

  const totalUsers = Math.max(1, statistics.totalUsers);

  const activePercent = Math.round(
    (statistics.activeUsers / totalUsers) * 100
  );

  const disabledPercent = Math.round(
    (statistics.disabledUsers / totalUsers) * 100
  );

  return (
    <div className="db">
      <div className="db-top">
        <div>
          <h1>Dashboard</h1>
          <p>{new Date().toLocaleDateString("en-US", { dateStyle: "full" })}</p>
        </div>
        <Link className="db-btn" to="/roles/create">
          + Create Role
        </Link>
      </div>

      {loading && <p>Loading dashboard...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <>
          <div className="db-stats">
            {stats.map(([label, value, note]) => (
              <div className="db-card" key={label}>
                <p>{label}</p>
                <strong>{value}</strong>
                <small>{note}</small>
              </div>
            ))}
          </div>

          <div className="db-columns">
            <div className="db-card">
              <h2>Users by Role</h2>

              {usersByRole.map((role) => (
                <div className="db-bar" key={role.name}>
                  <span>{role.name}</span>
                  <div>
                    <b
                      style={{
                        width: `${(Number(role.users || 0) / top) * 100}%`,
                      }}
                    />
                  </div>
                  <span>{role.users || 0}</span>
                </div>
              ))}

              {!usersByRole.length && <p>No roles available.</p>}
            </div>

            <div className="db-card">
              <h2>User Status</h2>

              <div
                className="db-donut"
                style={{
                  background:
                    statistics.totalUsers > 0
                      ? `conic-gradient(#4f32d1 0 ${activePercent}%, #f5b942 0 ${activePercent + disabledPercent}%, #eeebfa 0)`
                      : "#eeebfa",
                }}
              >
                <span>
                  {statistics.totalUsers}
                  <small>users</small>
                </span>
              </div>

              <ul>
                <li className="a">
                  Active <b>{statistics.activeUsers}</b>
                </li>
                <li className="p">
                  Disabled <b>{statistics.disabledUsers}</b>
                </li>
                <li className="o">
                  Other{" "}
                  <b>
                    {Math.max(
                      0,
                      statistics.totalUsers -
                        statistics.activeUsers -
                        statistics.disabledUsers
                    )}
                  </b>
                </li>
              </ul>
            </div>
          </div>

          <div className="db-card db-scroll">
            <div className="db-top">
              <h2>Recent Roles</h2>
              <Link to="/roles">View all →</Link>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Users</th>
                  <th>Created</th>
                  <th>Type</th>
                </tr>
              </thead>

              <tbody>
                {recentRoles.map((role) => (
                  <tr key={role.id}>
                    <td>{role.name}</td>
                    <td>{role.users || 0}</td>
                    <td>
                      {role.createdAt
                        ? new Date(role.createdAt).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      <span
                        className={`db-tag ${
                          role.isSystem ? "system" : "custom"
                        }`}
                      >
                        {role.isSystem ? "System" : "Custom"}
                      </span>
                    </td>
                  </tr>
                ))}

                {!recentRoles.length && (
                  <tr>
                    <td colSpan="4">No recent roles available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
