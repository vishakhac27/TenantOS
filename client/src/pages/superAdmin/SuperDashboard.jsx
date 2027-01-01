import { Page, Stats, read } from "../../components/common/ui";

export default function SuperDashboard() {
  const paid = read("tenantos_invoices").filter((i) => i.status === "Paid");
  return (
    <Page title="Platform Dashboard" note="All tenants at a glance.">
      <Stats
        items={[
          ["Total Tenants", read("tenantos_tenants").length],
          ["Revenue", paid.reduce((t, i) => t + Number(i.amount || 0), 0)],
          [
            "Active Subscriptions",
            read("tenantos_subscriptions").filter((s) => s.status === "Active").length,
          ],
        ]}
      />
    </Page>
  );
}
