import { Page, SettingsForm, session } from "../../components/common/ui";

export default function Preferences() {
  return (
    <Page title="Settings" note="Personal preferences.">
      <SettingsForm
        storageKey={`tenantos_prefs:${session().email}`}
        fields={[{ name: "emails", label: "Email notifications", options: ["On", "Off"] }]}
      />
    </Page>
  );
}
