import { Page, read, session } from "../../components/common/ui";

const team = () => read(`tenantos_members:${session().company || "default"}`);

export default function Team() {
  return (
    <Page title="Team" note="People in your company.">
      <div className="db-card db-scroll">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {team().map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{m.role}</td>
              </tr>
            ))}
            {!team().length && (
              <tr>
                <td colSpan="3">No team members yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
