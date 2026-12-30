import { signOut } from "@/app/auth/actions";
import { requireProfile } from "@/lib/auth/session";
import type { UserRole } from "@/lib/supabase/types-contract";

export async function AccountShell({ children, role }: {
  children: React.ReactNode;
  role?: UserRole;
}) {
  const profile = await requireProfile(role);
  return <>
    <div className="mb-6 flex items-center justify-between gap-4">
      <span>{profile.displayName} · {profile.role}</span>
      <form action={signOut}><button className="underline">Sign out</button></form>
    </div>
    {children}
  </>;
}
