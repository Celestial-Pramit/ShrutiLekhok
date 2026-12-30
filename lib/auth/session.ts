import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { USER_ROLES, type UserRole } from "@/lib/supabase/types-contract";

export const home = {
  STUDENT: "/student",
  SCRIBE: "/scribe",
  ADMIN: "/admin/verification",
} satisfies Record<UserRole, string>;

export async function requireProfile(required?: UserRole) {
  if (!isSupabaseConfigured()) redirect("/auth/sign-in?error=not_configured");
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/auth/sign-in");
  const { data } = await db.from("profiles")
    .select("display_name,role,account_status").eq("id", user.id).single();
  const role = z.enum(USER_ROLES).safeParse(data?.role);
  if (!role.success || data?.account_status !== "ACTIVE") {
    redirect("/auth/sign-in?error=access");
  }
  if (required && role.data !== required) redirect(home[role.data]);
  return { id: user.id, displayName: String(data.display_name), role: role.data };
}
