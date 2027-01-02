
import { Page, SettingsForm, session } from "../../components/common/ui";

const company = () => session().company || "default";

export default function Branding() {
  return (
    <Page title="Branding" note="Company logo and colours.">
      <SettingsForm
        storageKey={`tenantos_branding:${company()}`}
        apiEndpoint="/branding"
        apiFieldMap={{
          logo: "logoUrl",
          primary: "primaryColor",
          secondary: "secondaryColor",
        }}
        fields={[
          { name: "logo", label: "Logo URL", type: "url", optional: true },
          { name: "primary", label: "Primary colour", type: "color", optional: true },
          { name: "secondary", label: "Secondary colour", type: "color", optional: true },
        ]}
      />
    </Page>
  );
}
