"use server";

import { unstable_noStore as noStore } from "next/cache";
import { requireActionProfile } from "@/lib/auth/session";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import { createClient } from "@/lib/supabase/server";
import {
  setChecklistItemSchema,
  setPhaseCompleteSchema,
} from "@/lib/validation/coordination";
import { uuidSchema } from "@/lib/validation/rpc";

export async function getTimeline(planId: unknown) {
  noStore();
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = uuidSchema.safeParse(planId);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exam plan identifier.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "get_timeline", { plan: parsed.data });
}

export async function setChecklistItem(rawInput: unknown) {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = setChecklistItemSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid checklist item update.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "set_checklist_item", {
    plan: parsed.data.planId,
    item: parsed.data.itemId,
    done: parsed.data.done,
  });
}

export async function setPhaseComplete(rawInput: unknown) {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = setPhaseCompleteSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid phase update.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "set_phase_complete", {
    plan: parsed.data.planId,
    phase: parsed.data.phaseId,
    done: parsed.data.done,
  });
}
