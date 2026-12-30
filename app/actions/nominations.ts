"use server";

import { requireActionProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  rpcFindScribes,
  rpcInviteScribe,
  rpcNominationAction,
  type FoundScribe,
} from "@/lib/supabase/rpc";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  findScribesSchema,
  inviteScribeSchema,
  nominationActionSchema,
} from "@/lib/validation/rpc";

export async function findEligibleScribes(
  rawInput: unknown,
): Promise<ActionResult<FoundScribe[]>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = findScribesSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid search request parameters.",
      },
    };
  }

  const db = await createClient();
  return rpcFindScribes(db, parsed.data.planId, parsed.data.requestedSlot);
}

export async function inviteScribe(
  rawInput: unknown,
): Promise<ActionResult<{ associationId: string }>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = inviteScribeSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid invitation details.",
      },
    };
  }

  const db = await createClient();
  const result = await rpcInviteScribe(
    db,
    parsed.data.planId,
    parsed.data.scribeId,
    parsed.data.requestedSlot,
    parsed.data.expiry,
  );
  if (!result.ok) return result;
  return { ok: true, data: { associationId: result.data } };
}

export async function performNominationAction(
  rawInput: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = nominationActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid nomination action.",
      },
    };
  }

  const db = await createClient();
  return rpcNominationAction(db, parsed.data.nominationId, parsed.data.op);
}
