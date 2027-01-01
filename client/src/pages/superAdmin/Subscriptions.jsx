import { Page, Table } from "../../components/common/ui";

const text = (name, label, type) => ({ name, label, type });

const pick = (name, label, options) => ({ name, label, options });

const plan = pick("plan", "Plan", ["Free", "Pro", "Enterprise"]);

export default function Subscriptions() {
  return (
    <Page title="Subscriptions" note="Tenant plans and status.">
      <Table
        storageKey="tenantos_subscriptions"
        fields={[
          text("company", "Company"),
          plan,
          pick("status", "Status", ["Active", "Trial", "Cancelled"]),
        ]}
      />
    </Page>
  );
}
