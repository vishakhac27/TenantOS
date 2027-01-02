import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Page, Stats } from "../../components/common/ui";
import { platformApiRequest } from "../../services/api";

const actions = [
  ["Manage Tenants", "/super/tenants"],
  ["Manage Plans", "/super/plans"],
  ["Subscriptions", "/super/subscriptions"],
  ["Billing", "/super/billing"],
];

export default function SuperDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    platformApiRequest("/platform/dashboard")
      .then((response) => setDashboard(response.data))
      .catch((err) => setError(err.message || "Failed to load dashboard"));
  }, []);

  if (error || !dashboard) {
    return (
      <Page title="Platform Dashboard" note="All tenants at a glance.">
        <p>{error || "Loading dashboard..."}</p>
      </Page>
    );
  }

  const { tenants, revenue, subscriptions, recentTenants = [] } = dashboard;
  const total = Number(tenants.total || 0);
  const paid = Number(subscriptions.paid || 0);
  const percent = total ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  const other = Math.max(0, total - paid);

  return (
    <Page title="Platform Dashboard" note="All tenants at a glance.">
      <Stats
        items={[
          ["Total Tenants", total],
          ["Revenue", `${revenue.currency} ${revenue.total}`],
          ["Paid Subscriptions", paid],
          ["Without Paid Plan", other],
        ]}
      />

      <div className="db-columns">
        <div className="db-card">
          <h2>Quick Actions</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            {actions.map(([label, to]) => (
              <Link key={to} to={to} className="db-btn" style={{ textAlign: "center", padding: 18 }}>
                {label} →
              </Link>
            ))}
          </div>
        </div>

        <div className="db-card">
          <h2>Paid Conversion</h2>
          <div className="db-donut" style={{ background: `conic-gradient(#4f32d1 0 ${percent}%, #e5728a 0)` }}>
            <span>{percent}%<small>paid</small></span>
          </div>
          <ul>
            <li className="a">Paid <b>{paid}</b></li>
            <li className="o">Without paid plan <b>{other}</b></li>
          </ul>
        </div>
      </div>

      {recentTenants.length > 0 && (
        <div className="db-card db-scroll">
          <h2>Recent Tenants</h2>
          <table>
            <thead>
              <tr><th>Company</th><th>Subdomain</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {recentTenants.map((t) => (
                <tr key={t._id || t.id}>
                  <td>{t.name || t.companyName}</td>
                  <td>{t.subdomain}</td>
                  <td>{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  );
}