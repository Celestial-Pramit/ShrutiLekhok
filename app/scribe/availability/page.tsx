import { getDistricts } from "@/app/actions/reference";
import { listMyAvailabilityWindows } from "@/app/actions/scribe";
import { ScribeAvailabilityManager } from "@/components/scribe/scribe-availability-manager";

export default async function ScribeAvailabilityPage() {
  const [windowsRes, districtsRes] = await Promise.all([
    listMyAvailabilityWindows(),
    getDistricts(),
  ]);

  const districts = districtsRes.ok
    ? districtsRes.data.map((d) => ({ code: d.code, name_en: d.name_en }))
    : [{ code: "DHAKA", name_en: "Dhaka" }];

  return (
    <ScribeAvailabilityManager
      initialWindows={windowsRes.ok ? windowsRes.data : []}
      districts={districts}
    />
  );
}
