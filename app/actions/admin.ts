"use server";

import { requireActionProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { rpcReviewScribe } from "@/lib/supabase/rpc";
import type { ActionResult } from "@/lib/supabase/types-contract";
import { reviewScribeSchema } from "@/lib/validation/rpc";

export async function reviewScribeVerification(
  rawInput: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile("ADMIN");
  if (!auth.ok) return auth;

  const parsed = reviewScribeSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid verification review request.",
      },
    };
  }

  const db = await createClient();
  return rpcReviewScribe(db, parsed.data.reviewId, parsed.data.outcome);
}
