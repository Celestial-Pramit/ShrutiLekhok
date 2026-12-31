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
    ? (verifyRes.data?.status ??
      scribeProfile?.verificationStatus ??
      (scribeProfileRes.ok ? "NOT_SUBMITTED" : null))
    : (scribeProfile?.verificationStatus ?? null);

  return (
    <ScribeInbox
      displayName={profile.displayName}
      verificationStatus={verificationStatus}
      hasProfile={scribeProfileRes.ok ? Boolean(scribeProfile) : null}
      availabilityCount={availRes.ok ? availRes.data.length : null}
      initialInvitations={invRes.ok ? invRes.data : null}
      impact={impactRes.ok ? impactRes.data : null}
      errors={{
        invitations: invRes.ok ? null : invRes.error.message,
        impact: impactRes.ok ? null : impactRes.error.message,
        profile: scribeProfileRes.ok ? null : scribeProfileRes.error.message,
        verification: verifyRes.ok ? null : verifyRes.error.message,
        availability: availRes.ok ? null : availRes.error.message,
      }}
    />
  );
}
