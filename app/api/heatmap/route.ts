import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "NOT_IMPLEMENTED",
        message:
          "Heatmap aggregate snapshot endpoint will be implemented in Phase 8 with server-side suppression.",
      },
    },
    { status: 501 },
  );
}
