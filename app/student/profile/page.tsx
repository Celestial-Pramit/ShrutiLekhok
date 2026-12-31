import { getMyContact } from "@/app/actions/contact";
import { StudentProfileForm } from "@/components/account/student-profile-form";
import { requireProfile } from "@/lib/auth/session";

export default async function StudentProfilePage() {
  const [profile, contactRes] = await Promise.all([
    requireProfile("STUDENT"),
    getMyContact(),
  ]);

  return (
    <StudentProfileForm
      displayName={profile.displayName}
      initialContact={contactRes.ok ? contactRes.data : null}
    />
  );
}
