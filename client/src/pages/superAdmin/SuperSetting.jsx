import { Page, SettingsForm } from "../../components/common/ui";

const text = (name, label, type) => ({ name, label, type });

export default function SuperSettings() {
  return (
    <Page title="Platform Settings">
      <SettingsForm
        storageKey="tenantos_platform"
        fields={[text("platform", "Platform name"), text("support", "Support email", "email")]}
      />
    </Page>
  );
}
