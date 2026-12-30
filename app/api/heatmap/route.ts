import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { rpcDistrictBands } from "@/lib/supabase/rpc";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "NOT_CONFIGURED",
          message:
            "Aggregate heatmap snapshots are unavailable until Supabase is configured.",
        },
      },
      { status: 503 },
    );
  }

  const db = await createClient();
  const result = await rpcDistrictBands(db);

  if (!result.ok) {
    const status =
      result.error.code === "RATE_LIMITED"
        ? 429
        : result.error.code === "FORBIDDEN"
          ? 403
          : 500;
    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
