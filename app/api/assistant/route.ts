import { NextResponse, type NextRequest } from "next/server";
import {
  assistantRequestSchema,
  handleAssistantQuery,
} from "@/lib/assistant/deterministic";
import { requireActionProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const auth = await requireActionProfile();
  if (!auth.ok) {
    const status =
      auth.error.code === "UNAUTHENTICATED"
        ? 401
        : auth.error.code === "NOT_CONFIGURED"
          ? 503
          : 403;
    return NextResponse.json(auth, {
      status,
      headers: { "Cache-Control": "no-store, private" },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request body must be valid JSON.",
        },
      },
      { status: 422, headers: { "Cache-Control": "no-store, private" } },
    );
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Invalid assistant request.",
        },
      },
      { status: 422, headers: { "Cache-Control": "no-store, private" } },
    );
  }

  const db = await createClient();
  const payload = await handleAssistantQuery(db, auth.data.role, parsed.data);

  return NextResponse.json(
    { ok: true, data: payload },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    },
  );
}
