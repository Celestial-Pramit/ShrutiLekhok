import { listMyInvitations } from "@/app/actions/inbox";
import { getMyImpact } from "@/app/actions/reporting";
import {
  getMyScribeProfile,
  getMyVerificationStatus,
  listMyAvailabilityWindows,
} from "@/app/actions/scribe";
import { ScribeInbox } from "@/components/scribe/scribe-inbox";
import { requireProfile } from "@/lib/auth/session";

export default async function ScribeHomePage() {
  const [profile, invRes, impactRes, scribeProfileRes, verifyRes, availRes] =
    await Promise.all([
      requireProfile("SCRIBE"),
      listMyInvitations({ pageOffset: 0, includeHistory: true }),
      getMyImpact(),
      getMyScribeProfile(),
      getMyVerificationStatus(),
      listMyAvailabilityWindows(),
    ]);

  const scribeProfile = scribeProfileRes.ok ? scribeProfileRes.data : null;
  const verificationStatus = verifyRes.ok
    ? (verifyRes.data?.status ?? scribeProfile?.verificationStatus ?? "UNVERIFIED")
    : (scribeProfile?.verificationStatus ?? "UNVERIFIED");
  const availabilityCount = availRes.ok ? availRes.data.length : 0;

  return (
    <ScribeInbox
      displayName={profile.displayName}
      verificationStatus={verificationStatus}
      hasProfile={Boolean(scribeProfile)}
      availabilityCount={availabilityCount}
      initialInvitations={invRes.ok ? invRes.data : []}
      impact={
        impactRes.ok ? impactRes.data : { students_helped: 0, badge: "" }
      }
    />
  );
}
