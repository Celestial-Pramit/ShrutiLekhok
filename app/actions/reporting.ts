"use server";

import { requireActionProfile } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  rpcMyImpact,
  rpcPlanProgress,
  rpcReportDecision,
  rpcReportHelp,
  type PlanProgress,
  type ScribeImpact,
} from "@/lib/supabase/rpc";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  planProgressSchema,
  reportDecisionSchema,
  reportHelpSchema,
} from "@/lib/validation/rpc";

export async function reportAuthorityDecision(
  rawInput: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = reportDecisionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid authority decision payload.",
      },
    };
  }

  const db = await createClient();
  return rpcReportDecision(
    db,
    parsed.data.nominationId,
    parsed.data.decision,
    parsed.data.reason,
  );
}

export async function getPlanProgress(
  rawInput: unknown,
): Promise<ActionResult<PlanProgress | null>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = planProgressSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exam plan identifier.",
      },
    };
  }

  const db = await createClient();
  return rpcPlanProgress(db, parsed.data.planId);
}

export async function reportScribeHelp(
  rawInput: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = reportHelpSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid help report payload.",
      },
    };
  }

  const db = await createClient();
  return rpcReportHelp(db, parsed.data.planId, parsed.data.nominationId);
}

export async function getMyImpact(): Promise<ActionResult<ScribeImpact>> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const db = await createClient();
  return rpcMyImpact(db);
}
