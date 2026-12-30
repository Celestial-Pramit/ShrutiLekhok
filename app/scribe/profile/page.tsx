import { getMyContact } from "@/app/actions/contact";
import { getDistricts } from "@/app/actions/reference";
import {
  getMyScribeProfile,
  getMyVerificationStatus,
} from "@/app/actions/scribe";
import { ScribeProfileForm } from "@/components/scribe/scribe-profile-form";

export default async function ScribeProfilePage() {
  const [profileRes, districtsRes, contactRes, verifyRes] = await Promise.all([
    getMyScribeProfile(),
    getDistricts(),
    getMyContact(),
    getMyVerificationStatus(),
  ]);

  const districts = districtsRes.ok
    ? districtsRes.data.map((d) => ({ code: d.code, name_en: d.name_en }))
    : [{ code: "DHAKA", name_en: "Dhaka" }];

  return (
    <ScribeProfileForm
      initialProfile={profileRes.ok ? profileRes.data : null}
      districts={districts}
      initialContact={contactRes.ok ? contactRes.data : null}
      verificationStatus={verifyRes.ok && verifyRes.data ? verifyRes.data.status : "UNVERIFIED"}
    />
  );
}
