import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";

const PROTECTED_PREFIXES = [
  "/assistant",
  "/student",
  "/scribe",
  "/admin",
  "/messages",
] as const;

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = getPublicEnv();
  const pathname = request.nextUrl.pathname;

  // Allow local scaffold development and builds before Supabase env vars are set.
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return response;
  }

  // Fast path: skip remote auth.getUser() on public routes when no Supabase auth
  // cookies exist, avoiding unnecessary cross-network round-trips for guests.
  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));
  if (!hasAuthCookie && !isProtectedPath(pathname)) {
    return response;
  }

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Refreshes the auth token if expired. Do not remove.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Hard HTTP 307 redirect for unauthenticated access to protected app routes
  // (prevents streaming a 200 shell for /assistant, /student, /scribe, /admin, /messages).
  if (!user && isProtectedPath(pathname)) {
    const signInUrl = new URL("/auth/sign-in", request.url);
    signInUrl.searchParams.set("next", pathname);
    const redirectResponse = NextResponse.redirect(signInUrl, 307);
    redirectResponse.headers.set("Cache-Control", "no-store, private");
    return redirectResponse;
  }

  return response;
}
