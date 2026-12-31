"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { demoRoleSchema, getDemoCredentialForRole } from "@/lib/auth/demo-access";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { home, requireProfile } from "@/lib/auth/session";

const credentials = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(256),
});

function safeNextPath(raw: FormDataEntryValue | null, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("\\") &&
    !trimmed.startsWith("/auth/")
  ) {
    return trimmed;
  }
  return fallback;
}

export async function signIn(form: FormData) {
  if (!isSupabaseConfigured()) redirect("/auth/sign-in?error=not_configured");
  const input = credentials.safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/auth/sign-in?error=credentials");
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword(input.data);
  if (error) {
    if (error.code === "email_not_confirmed") {
      redirect("/auth/sign-in?error=email_unconfirmed");
    }
    redirect("/auth/sign-in?error=credentials");
  }
  const roleHome = home[(await requireProfile()).role];
  redirect(safeNextPath(form.get("next"), roleHome));
}

export async function signUp(form: FormData) {
  if (!isSupabaseConfigured()) redirect("/auth/sign-up?error=not_configured");
  const input = credentials
    .extend({
      display_name: z.string().trim().min(1).max(80),
      role: z.enum(["STUDENT", "SCRIBE"]),
      password: z.string().min(8).max(256),
    })
    .safeParse(Object.fromEntries(form));
  if (!input.success) redirect("/auth/sign-up?error=registration");
  const { email, password, display_name, role } = input.data;
  const db = await createClient();
  const { data, error } = await db.auth.signUp({
    email,
    password,
    options: {
      data: { display_name, role },
      emailRedirectTo: new URL(
        "/auth/callback",
        getPublicEnv().NEXT_PUBLIC_SITE_URL,
      ).href,
    },
  });
  if (error) redirect("/auth/sign-up?error=registration");
  if (!data.session) {
    const { error: signInError } = await db.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) redirect("/auth/sign-in?check=email");
  }
  const roleHome = home[(await requireProfile()).role];
  redirect(safeNextPath(form.get("next"), roleHome));
}

export async function signOut() {
  if (!isSupabaseConfigured()) redirect("/auth/sign-in?error=not_configured");
  const db = await createClient();
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) throw new Error("Unable to sign out. Please retry.");
  redirect("/auth/sign-in");
}

/**
 * Normal Supabase password sign-in using server-side env-configured synthetic
 * demo credentials when DEMO_ACCESS_ENABLED=true. No auth bypass or client secrets.
 */
export async function signInAsDemo(form: FormData) {
  if (!isSupabaseConfigured()) redirect("/auth/sign-in?error=not_configured");
  const parsed = demoRoleSchema.safeParse(form.get("demo_role"));
  if (!parsed.success) redirect("/auth/sign-in?error=demo_disabled");
  const creds = getDemoCredentialForRole(parsed.data);
  if (!creds) redirect("/auth/sign-in?error=demo_disabled");
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword(creds);
  if (error) redirect("/auth/sign-in?error=credentials");
  const roleHome = home[(await requireProfile()).role];
  redirect(safeNextPath(form.get("next"), roleHome));
}
