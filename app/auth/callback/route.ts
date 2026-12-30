import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { home, requireProfile } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code && isSupabaseConfigured()) {
    const db = await createClient();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) {
      const profile = await requireProfile();
      return NextResponse.redirect(new URL(home[profile.role], request.url));
    }
  }
  return NextResponse.redirect(new URL("/auth/sign-in?error=auth_callback", request.url));
}
