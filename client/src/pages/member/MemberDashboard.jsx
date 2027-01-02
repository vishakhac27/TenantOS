import { Link } from "react-router-dom";
import { Page, Stats, read, session } from "../../components/common/ui";

const actions = [
  ["My Profile", "/profile"],
  ["View Team", "/team"],
  ["Notifications", "/notifications"],
  ["Settings", "/settings"],
];

export default function MemberDashboard() {
  const user = session();
  const team = read(`tenantos_members:${user.company || "default"}`);
  const details = [
    ["Name", user.name],
    ["Email", user.email],
    ["Company", user.company],
  ];

  return (
    <Page title={`Hello, ${user.name || "there"}`} note="Your workspace overview.">
      <Stats
        items={[
          ["Company", user.company || "—"],
          ["Team Members", team.length],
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
          <h2>My Details</h2>
          {details.map(([label, value]) => (
            <div key={label} style={{ marginBottom: 12 }}>
              <p>{label}</p>
              <strong>{value || "—"}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="db-card db-scroll">
        <h2>My Team</h2>
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th></tr>
          </thead>
          <tbody>
            {team.slice(0, 5).map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{m.role}</td>
              </tr>
            ))}
            {!team.length && <tr><td colSpan="3">No team members yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Page>
  );
}