import type { SupabaseClient } from "@supabase/supabase-js";
import { mapDatabaseError } from "@/lib/supabase/errors";
import type { ActionResult, ScribeSlot } from "@/lib/supabase/types-contract";
import type {
  NominationOp,
  ReportedDecision,
  ReviewOutcome,
} from "@/lib/validation/rpc";

export interface FoundScribe {
  scribe_id: string;
  display_name: string;
  education_level: string;
  languages: string[];
  subjects: string[];
  skills: string[];
}

export interface PlanProgress {
  done: number;
  required: number;
  milestone_date: string | null;
  reported_ready: boolean;
}

export interface ScribeImpact {
  students_helped: number;
  badge: string | null;
}

export interface DistrictBandRow {
  district_code: string;
  window_start: string;
  window_end: string;
  calculated_at: string;
  source_mode: "SYNTHETIC" | "CONSENTED";
  demand_band: "0" | "5-9" | "10-19" | "20+" | null;
  supply_band: "0" | "5-9" | "10-19" | "20+" | null;
  gap_band: "SIMILAR" | "DEMAND_HIGHER" | "SUPPLY_HIGHER" | null;
  suppressed: boolean;
}

/**
 * Wraps the 11 granted public RPC functions from supabase/migrations/.
 * Always receives a session-scoped Supabase client (never service_role).
 */

export async function rpcSetContact(
  db: SupabaseClient,
  phone: string,
  allowReveal: boolean,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("set_contact", {
    phone,
    allow_reveal: allowReveal,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcFindScribes(
  db: SupabaseClient,
  planId: string,
  requestedSlot: ScribeSlot,
): Promise<ActionResult<FoundScribe[]>> {
  const { data, error } = await db.rpc("find_scribes", {
    plan: planId,
    requested_slot: requestedSlot,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: (data ?? []) as FoundScribe[] };
}

export async function rpcInviteScribe(
  db: SupabaseClient,
  planId: string,
  scribeId: string,
  requestedSlot: ScribeSlot,
  expiry?: string | null,
): Promise<ActionResult<string>> {
  const { data, error } = await db.rpc("invite_scribe", {
    plan: planId,
    scribe: scribeId,
    requested_slot: requestedSlot,
    expiry: expiry ?? null,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: String(data) };
}

export async function rpcNominationAction(
  db: SupabaseClient,
  nominationId: string,
  op: NominationOp,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("nomination_action", {
    nomination: nominationId,
    op,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcRevealContact(
  db: SupabaseClient,
  nominationId: string,
): Promise<ActionResult<string>> {
  const { data, error } = await db.rpc("reveal_contact", {
    nomination: nominationId,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: String(data) };
}

export async function rpcReviewScribe(
  db: SupabaseClient,
  reviewId: string,
  outcome: ReviewOutcome,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("review_scribe", {
    review_id: reviewId,
    outcome,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcReportDecision(
  db: SupabaseClient,
  nominationId: string,
  decision: ReportedDecision,
  reason?: string | null,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("report_decision", {
    nomination: nominationId,
    decision,
    reason: reason ?? null,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcPlanProgress(
  db: SupabaseClient,
  planId: string,
): Promise<ActionResult<PlanProgress | null>> {
  const { data, error } = await db.rpc("plan_progress", { plan: planId });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  const rows = (data ?? []) as Array<{
    done: number | string;
    required: number | string;
    milestone_date: string | null;
    reported_ready: boolean;
  }>;
  const first = rows[0];
  if (!first) return { ok: true, data: null };
  return {
    ok: true,
    data: {
      done: Number(first.done),
      required: Number(first.required),
      milestone_date: first.milestone_date,
      reported_ready: Boolean(first.reported_ready),
    },
  };
}

export async function rpcReportHelp(
  db: SupabaseClient,
  planId: string,
  nominationId: string | null,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("report_help", {
    plan: planId,
    nomination: nominationId,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcMyImpact(
  db: SupabaseClient,
): Promise<ActionResult<ScribeImpact>> {
  const { data, error } = await db.rpc("my_impact");
  if (error) return { ok: false, error: mapDatabaseError(error) };
  const rows = (data ?? []) as Array<{
    students_helped: number | string;
    badge: string | null;
  }>;
  const first = rows[0];
  return {
    ok: true,
    data: {
      students_helped: first ? Number(first.students_helped) : 0,
      badge: first?.badge ?? null,
    },
  };
}

export async function rpcDistrictBands(
  db: SupabaseClient,
): Promise<ActionResult<DistrictBandRow[]>> {
  const { data, error } = await db.rpc("district_bands");
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: (data ?? []) as DistrictBandRow[] };
}
