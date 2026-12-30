import { listMyInvitations } from "@/app/actions/inbox";
import { getMyImpact } from "@/app/actions/reporting";
import { ScribeInbox } from "@/components/scribe/scribe-inbox";

export default async function ScribeHomePage() {
  const [invRes, impactRes] = await Promise.all([
    listMyInvitations({ pageOffset: 0, includeHistory: false }),
    getMyImpact(),
  ]);

  return (
    <ScribeInbox
      initialInvitations={invRes.ok ? invRes.data : []}
      impact={
        impactRes.ok ? impactRes.data : { students_helped: 0, badge: "" }
      }
    />
  );
}
