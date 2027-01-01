import { Page, Table } from "../../components/common/ui";

const text = (name, label, type) => ({ name, label, type });

const pick = (name, label, options) => ({ name, label, options });

export default function Tenants() {
  return (
    <Page title="Tenants" note="Register, activate or suspend companies.">
      <Table
        storageKey="tenantos_tenants"
        fields={[
          text("company", "Company"),
          text("email", "Admin email", "email"),
          pick("status", "Status", ["Active", "Suspended"]),
        ]}
      />
    </Page>
  );
}
