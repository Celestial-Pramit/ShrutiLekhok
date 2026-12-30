import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "NOT_IMPLEMENTED",
        message:
          "Grounded read-only assistant endpoint will be implemented in Phase 8.",
      },
    },
    { status: 501 },
  );
}
