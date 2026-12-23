import { useState } from "react";
import { Link } from "react-router-dom";
import "./Dashboard.css";

export default function Dashboard() {
  const [roles] = useState(() => JSON.parse(localStorage.getItem("tenantos_roles") || "[]"));

  const count = (status) => roles.filter((r) => r.status === status).length;
  const users = roles.reduce((t, r) => t + Number(r.users || 0), 0);
  const top = Math.max(1, ...roles.map((r) => Number(r.users || 0)));
  const pct = (n) => (roles.length ? Math.round((n / roles.length) * 100) : 0);
  const active = pct(count("Active"));
  const pending = pct(count("Pending"));

  const stats = [
    ["Total Roles", roles.length, "Defined in workspace"],
    ["Assigned Users", users, "Across all roles"],
    ["Active Roles", count("Active"), `${active}% of all roles`],
    ["Pending Reviews", count("Pending"), "Awaiting approval"],
  ];

  return (
    <div className="db">
      <div className="db-top">
        <div>
          <h1>Dashboard</h1>
          <p>{new Date().toLocaleDateString("en-US", { dateStyle: "full" })}</p>
        </div>
        <Link className="db-btn" to="/roles/create">+ Create Role</Link>
      </div>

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
          {roles.map((r) => (
            <div className="db-bar" key={r.id}>
              <span>{r.name}</span>
              <div><b style={{ width: `${(Number(r.users || 0) / top) * 100}%` }} /></div>
              <span>{r.users || 0}</span>
            </div>
          ))}
          {!roles.length && <p>No roles saved yet.</p>}
        </div>

        <div className="db-card">
          <h2>Role Status</h2>
          <div
            className="db-donut"
            style={{
              background: roles.length
                ? `conic-gradient(#4f32d1 0 ${active}%, #f5b942 0 ${active + pending}%, #e5728a 0)`
                : "#eeebfa",
            }}
          >
            <span>{roles.length}<small>roles</small></span>
          </div>
          <ul>
            <li className="a">Active <b>{count("Active")}</b></li>
            <li className="p">Pending <b>{count("Pending")}</b></li>
            <li className="o">Other <b>{roles.length - count("Active") - count("Pending")}</b></li>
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
            <tr><th>Role</th><th>Users</th><th>Created</th><th>Status</th></tr>
          </thead>
          <tbody>
            {[...roles].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5).map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.users || 0}</td>
                <td>{r.date}</td>
                <td><span className={`db-tag ${(r.status || "").toLowerCase()}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}