import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  USER_ROLES,
  type ActionResult,
  type UserRole,
} from "@/lib/supabase/types-contract";

export const home = {
  STUDENT: "/student",
  SCRIBE: "/scribe",
  ADMIN: "/admin/verification",
} satisfies Record<UserRole, string>;

export interface ProfileSummary {
  id: string;
  displayName: string;
  role: UserRole;
}

/**
 * Non-redirecting session + active profile resolver.
 * Always verifies the user via Supabase Auth (`getUser()`), never `getSession()`.
 */
export async function getCurrentProfile(): Promise<ProfileSummary | null> {
  if (!isSupabaseConfigured()) return null;

  const db = await createClient();
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();

  if (authError || !user) return null;

  const { data, error } = await db
    .from("profiles")
    .select("display_name,role,account_status")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;

  const role = z.enum(USER_ROLES).safeParse(data.role);
  if (!role.success || data.account_status !== "ACTIVE") return null;

  return {
    id: user.id,
    displayName: String(data.display_name),
    role: role.data,
  };
}

/**
 * Redirecting profile guard for Server Components and layouts.
 */
export async function requireProfile(
  required?: UserRole,
): Promise<ProfileSummary> {
  if (!isSupabaseConfigured()) redirect("/auth/sign-in?error=not_configured");

  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();

  if (!user) redirect("/auth/sign-in");

  const { data } = await db
    .from("profiles")
    .select("display_name,role,account_status")
    .eq("id", user.id)
    .single();

  const role = z.enum(USER_ROLES).safeParse(data?.role);
  if (!role.success || data?.account_status !== "ACTIVE") {
    redirect("/auth/sign-in?error=access");
  }

  if (required && role.data !== required) redirect(home[role.data]);

  return {
    id: user.id,
    displayName: String(data.display_name),
    role: role.data,
  };
}

/**
 * Non-redirecting authorization guard for Server Actions and Route Handlers.
 * Returns structured ActionResult errors instead of throwing NEXT_REDIRECT.
 */
export async function requireActionProfile(
  required?: UserRole,
): Promise<ActionResult<ProfileSummary>> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: {
        code: "NOT_CONFIGURED",
        message: "Backend service is not configured yet.",
      },
    };
  }

  const db = await createClient();
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to continue.",
      },
    };
  }

  const { data, error } = await db
    .from("profiles")
    .select("display_name,role,account_status")
    .eq("id", user.id)
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: {
        code: "FORBIDDEN",
        message: "Your profile could not be verified.",
      },
    };
  }

  const role = z.enum(USER_ROLES).safeParse(data.role);
  if (!role.success || data.account_status !== "ACTIVE") {
    return {
      ok: false,
      error: {
        code: "FORBIDDEN",
        message: "Your account is not active.",
      },
    };
  }

  if (required && role.data !== required) {
    return {
      ok: false,
      error: {
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action.",
      },
    };
  }

  return {
    ok: true,
    data: {
      id: user.id,
      displayName: String(data.display_name),
      role: role.data,
    },
  };
}
