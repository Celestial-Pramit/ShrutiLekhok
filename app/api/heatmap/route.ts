import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { computeNationwideSummary } from "@/lib/heatmap/classification";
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

  const sample = result.data[0] ?? null;
  const summary = computeNationwideSummary(result.data);

  return NextResponse.json(
    {
      ok: true,
      data: result.data,
      meta: {
        windowStart: sample?.window_start ?? null,
        windowEnd: sample?.window_end ?? null,
        calculatedAt: sample?.calculated_at ?? null,
        sourceMode: sample?.source_mode ?? "UNKNOWN",
        suppressionRule: "1-4 distinct contributors suppressed server-side",
        summary,
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
