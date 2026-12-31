import { HomeSections } from "@/components/home/home-sections";
import { getCurrentProfile } from "@/lib/auth/session";

export default async function HomePage() {
  const profile = await getCurrentProfile();
  return <HomeSections role={profile?.role ?? null} />;
}
