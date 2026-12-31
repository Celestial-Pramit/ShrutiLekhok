import { requireProfile } from "@/lib/auth/session";
import type { UserRole } from "@/lib/supabase/types-contract";

export async function AccountShell({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: UserRole;
}) {
  await requireProfile(role);
  return <>{children}</>;
}
