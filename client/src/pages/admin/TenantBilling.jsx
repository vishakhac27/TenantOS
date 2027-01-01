import { Page, read, session } from "../../components/common/ui";

const company = () => session().company || "default";

export default function TenantBilling() {
  const invoices = read("tenantos_invoices").filter((i) => i.company === company());
  const sub = read("tenantos_subscriptions").find((s) => s.company === company());
  return (
    <Page title="Billing" note={`Current plan: ${sub?.plan || "Not set"}`}>
      <div className="db-card db-scroll">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id}>
                <td>{i.date}</td>
                <td>{i.amount}</td>
                <td>{i.status}</td>
              </tr>
            ))}
            {!invoices.length && (
              <tr>
                <td colSpan="3">No invoices yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
