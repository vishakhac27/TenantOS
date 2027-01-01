import { Page, Stats, read, session } from "../../components/common/ui";

const team = () => read(`tenantos_members:${session().company || "default"}`);

export default function MemberDashboard() {
  return (
    <Page title={`Hello, ${session().name}`} note="Your workspace overview.">
      <Stats
        items={[
          ["Company", session().company || "—"],
          ["Team Members", team().length],
        ]}
      />
    </Page>
  );
}
