import { Page, SettingsForm, session } from "../../components/common/ui";

const company = () => session().company || "default";

export default function CompanySettings() {
  return (
    <Page title="Company Settings">
      <SettingsForm
        storageKey={`tenantos_company:${company()}`}
        fields={[
          { name: "name", label: "Company name" },
          { name: "phone", label: "Phone" },
          { name: "address", label: "Address" },
        ]}
      />
    </Page>
  );
}
