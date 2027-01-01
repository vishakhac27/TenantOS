import { Page, Table } from "../../components/common/ui";

const text = (name, label, type) => ({ name, label, type });

const pick = (name, label, options) => ({ name, label, options });

const plan = pick("plan", "Plan", ["Free", "Pro", "Enterprise"]);

export default function Plans() {
  return (
    <Page title="Plans" note="Manage Free, Pro and Enterprise plans.">
      <Table
        storageKey="tenantos_plans"
        fields={[plan, text("price", "Monthly price", "number"), text("limit", "User limit", "number")]}
      />
    </Page>
  );
}
