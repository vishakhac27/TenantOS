import { Page, Table } from "../../components/common/ui";

const text = (name, label, type) => ({ name, label, type });

const pick = (name, label, options) => ({ name, label, options });

export default function SuperBilling() {
  return (
    <Page title="Billing" note="Payments and invoices across all tenants.">
      <Table
        storageKey="tenantos_invoices"
        fields={[
          text("company", "Company"),
          text("amount", "Amount", "number"),
          text("date", "Date", "date"),
          pick("status", "Status", ["Paid", "Pending"]),
        ]}
      />
    </Page>
  );
}
