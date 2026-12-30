import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  USER_ROLES,
  type ActionError,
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

type SessionResolution =
  | { status: "ok"; profile: ProfileSummary }
  | { status: "not_configured" }
  | { status: "unauthenticated" }
  | { status: "invalid_profile" };

/**
 * Single source of truth for session + active profile resolution.
 * Always verifies the caller via Supabase Auth (`getUser()`), never `getSession()`.
 */
async function resolveAuthenticatedProfile(): Promise<SessionResolution> {
  if (!isSupabaseConfigured()) return { status: "not_configured" };

  const db = await createClient();
  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();

  if (authError || !user) return { status: "unauthenticated" };

  const { data, error } = await db
    .from("profiles")
    .select("display_name,role,account_status")
    .eq("id", user.id)
    .single();

  if (error || !data) return { status: "invalid_profile" };

  const role = z.enum(USER_ROLES).safeParse(data.role);
  if (!role.success || data.account_status !== "ACTIVE") {
    return { status: "invalid_profile" };
  }

  return {
    status: "ok",
    profile: {
      id: user.id,
      displayName: String(data.display_name),
      role: role.data,
    },
  };
}

function resolutionError(
  status: Exclude<SessionResolution["status"], "ok">,
): ActionError {
  switch (status) {
    case "not_configured":
      return {
        code: "NOT_CONFIGURED",
        message: "Backend service is not configured yet.",
      };
    case "unauthenticated":
      return {
        code: "UNAUTHENTICATED",
        message: "Please sign in to continue.",
      };
    case "invalid_profile":
      return {
        code: "FORBIDDEN",
        message: "Your account profile could not be verified or is not active.",
      };
  }
}

/**
 * Non-redirecting profile resolver for public pages or optional auth UI.
 */
export async function getCurrentProfile(): Promise<ProfileSummary | null> {
  const result = await resolveAuthenticatedProfile();
  return result.status === "ok" ? result.profile : null;
}

/**
 * Redirecting profile guard for Server Components and role layouts.
 */
export async function requireProfile(
  required?: UserRole,
): Promise<ProfileSummary> {
  const result = await resolveAuthenticatedProfile();

  if (result.status === "not_configured") {
    redirect("/auth/sign-in?error=not_configured");
  }
  if (result.status === "unauthenticated") {
    redirect("/auth/sign-in");
  }
  if (result.status === "invalid_profile") {
    redirect("/auth/sign-in?error=access");
  }

  if (required && result.profile.role !== required) {
    redirect(home[result.profile.role]);
  }

  return result.profile;
}

/**
 * Non-redirecting authorization guard for Server Actions and Route Handlers.
 * Returns structured ActionResult errors instead of throwing NEXT_REDIRECT.
 */
export async function requireActionProfile(
  required?: UserRole,
): Promise<ActionResult<ProfileSummary>> {
  const result = await resolveAuthenticatedProfile();
  if (result.status !== "ok") {
    return { ok: false, error: resolutionError(result.status) };
  }

  if (required && result.profile.role !== required) {
    return {
      ok: false,
      error: {
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action.",
      },
    };
  }

  return { ok: true, data: result.profile };
}
