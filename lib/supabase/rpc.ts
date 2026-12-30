import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/supabase/database.types";
import { mapDatabaseError } from "@/lib/supabase/errors";
import { rpcResults } from "@/lib/supabase/rpc-contracts";
import type { ActionResult, ScribeSlot } from "@/lib/supabase/types-contract";
import type {
  NominationOp,
  ReportedDecision,
  ReviewOutcome,
} from "@/lib/validation/rpc";

export type AppSupabaseClient = SupabaseClient<Database>;

export type FoundScribe =
  Database["public"]["Functions"]["find_scribes"]["Returns"][number];
export type PlanProgress =
  Database["public"]["Functions"]["plan_progress"]["Returns"][number];
export type ScribeImpact =
  Database["public"]["Functions"]["my_impact"]["Returns"][number];
export type DistrictBandRow =
  Database["public"]["Functions"]["district_bands"]["Returns"][number];
export type DistrictRow =
  Database["public"]["Functions"]["get_districts"]["Returns"][number];

function parseFailed(): ActionResult<never> {
  return {
    ok: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Received an unexpected response from the server.",
    },
  };
}

/**
 * Typed wrappers for all 34 granted public RPC functions (migrations 001–011).
 * Always receives a session-scoped Supabase client (never service_role).
 */

export async function rpcGetDistricts(
  db: AppSupabaseClient,
): Promise<ActionResult<DistrictRow[]>> {
  const { data, error } = await db.rpc("get_districts");
  if (error) return { ok: false, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_districts.safeParse(data ?? []);
  if (!parsed.success) return parseFailed();
  return { ok: true, data: parsed.data };
}

export async function rpcGetMyContact(
  db: AppSupabaseClient,
): Promise<ActionResult<{ phone: string; consent: boolean } | null>> {
  const { data, error } = await db.rpc("get_my_contact");
  if (error) return { ok: false, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_my_contact.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true, data: parsed.data };
}

export async function rpcSetContact(
  db: AppSupabaseClient,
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
  db: AppSupabaseClient,
  planId: string,
  requestedSlot: ScribeSlot,
): Promise<ActionResult<FoundScribe[]>> {
  const { data, error } = await db.rpc("find_scribes", {
    plan: planId,
    requested_slot: requestedSlot,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: data ?? [] };
}

export async function rpcInviteScribe(
  db: AppSupabaseClient,
  planId: string,
  scribeId: string,
  requestedSlot: ScribeSlot,
  expiry?: string | null,
): Promise<ActionResult<string>> {
  const { data, error } = await db.rpc("invite_scribe", {
    plan: planId,
    scribe: scribeId,
    requested_slot: requestedSlot,
    ...(expiry ? { expiry } : {}),
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data };
}

export async function rpcNominationAction(
  db: AppSupabaseClient,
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
  db: AppSupabaseClient,
  nominationId: string,
): Promise<ActionResult<string>> {
  const { data, error } = await db.rpc("reveal_contact", {
    nomination: nominationId,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data };
}

export async function rpcReviewScribe(
  db: AppSupabaseClient,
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
  db: AppSupabaseClient,
  nominationId: string,
  decision: ReportedDecision,
  reason?: string | null,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("report_decision", {
    nomination: nominationId,
    decision,
    ...(reason ? { reason } : {}),
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcPlanProgress(
  db: AppSupabaseClient,
  planId: string,
): Promise<ActionResult<PlanProgress | null>> {
  const { data, error } = await db.rpc("plan_progress", { plan: planId });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: data?.[0] ?? null };
}

export async function rpcReportHelp(
  db: AppSupabaseClient,
  planId: string,
  nominationId: string | null,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("report_help", {
    plan: planId,
    // Generated type marks nomination non-null, though SQL accepts null to withdraw.
    nomination: nominationId as unknown as string,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcMyImpact(
  db: AppSupabaseClient,
): Promise<ActionResult<ScribeImpact>> {
  const { data, error } = await db.rpc("my_impact");
  if (error) return { ok: false, error: mapDatabaseError(error) };
  const first = data?.[0];
  return {
    ok: true,
    data: first ?? { students_helped: 0, badge: "" },
  };
}

export async function rpcDistrictBands(
  db: AppSupabaseClient,
): Promise<ActionResult<DistrictBandRow[]>> {
  const { data, error } = await db.rpc("district_bands");
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: data ?? [] };
}

export async function rpcGetMyScribeProfile(db: AppSupabaseClient) {
  const { data, error } = await db.rpc("get_my_scribe_profile");
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_my_scribe_profile.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcUpsertScribeProfile(
  db: AppSupabaseClient,
  args: Database["public"]["Functions"]["upsert_scribe_profile"]["Args"],
) {
  const { data, error } = await db.rpc("upsert_scribe_profile", args);
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.upsert_scribe_profile.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcSubmitVerification(db: AppSupabaseClient) {
  const { data, error } = await db.rpc("submit_verification");
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.submit_verification.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcGetMyVerificationStatus(db: AppSupabaseClient) {
  const { data, error } = await db.rpc("get_my_verification_status");
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_my_verification_status.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcGetVerificationQueue(db: AppSupabaseClient) {
  const { data, error } = await db.rpc("get_verification_queue");
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_verification_queue.safeParse(data ?? []);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcGetMyAvailability(db: AppSupabaseClient) {
  const { data, error } = await db.rpc("get_my_availability");
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_my_availability.safeParse(data ?? []);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcAddAvailability(
  db: AppSupabaseClient,
  args: Database["public"]["Functions"]["add_availability"]["Args"],
) {
  const { data, error } = await db.rpc("add_availability", args);
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.add_availability.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcUpdateAvailability(
  db: AppSupabaseClient,
  args: Database["public"]["Functions"]["update_availability"]["Args"],
) {
  const { data, error } = await db.rpc("update_availability", args);
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.update_availability.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcRemoveAvailability(
  db: AppSupabaseClient,
  windowId: string,
) {
  const { data, error } = await db.rpc("remove_availability", {
    window_id: windowId,
  });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.remove_availability.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcCreateExamPlan(
  db: AppSupabaseClient,
  details: Json,
) {
  const { data, error } = await db.rpc("create_exam_plan", { details });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.create_exam_plan.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcUpdateExamPlan(
  db: AppSupabaseClient,
  planId: string,
  details: Json,
) {
  const { data, error } = await db.rpc("update_exam_plan", {
    plan: planId,
    details,
  });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.update_exam_plan.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcArchiveExamPlan(
  db: AppSupabaseClient,
  planId: string,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("archive_exam_plan", { plan: planId });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcGetMyExamPlans(db: AppSupabaseClient) {
  const { data, error } = await db.rpc("get_my_exam_plans");
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_my_exam_plans.safeParse(data ?? []);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcGetExamPlan(db: AppSupabaseClient, planId: string) {
  const { data, error } = await db.rpc("get_exam_plan", { plan: planId });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_exam_plan.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcUpsertExamSession(
  db: AppSupabaseClient,
  args: Database["public"]["Functions"]["upsert_exam_session"]["Args"],
) {
  const { data, error } = await db.rpc("upsert_exam_session", args);
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.upsert_exam_session.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcRemoveExamSession(
  db: AppSupabaseClient,
  planId: string,
  sessionId: string,
): Promise<ActionResult<null>> {
  const { error } = await db.rpc("remove_exam_session", {
    plan: planId,
    session_id: sessionId,
  });
  if (error) return { ok: false, error: mapDatabaseError(error) };
  return { ok: true, data: null };
}

export async function rpcGetMyInvitations(
  db: AppSupabaseClient,
  pageOffset = 0,
) {
  const { data, error } = await db.rpc("get_my_invitations", {
    page_offset: pageOffset,
  });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_my_invitations.safeParse(data ?? []);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcGetPlanNominations(
  db: AppSupabaseClient,
  planId: string,
) {
  const { data, error } = await db.rpc("get_plan_nominations", {
    plan: planId,
  });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_plan_nominations.safeParse(data ?? []);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcGetInvitationDetails(
  db: AppSupabaseClient,
  nominationId: string,
) {
  const { data, error } = await db.rpc("get_invitation_details", {
    nomination: nominationId,
  });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.get_invitation_details.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcExpireInvitations(
  db: AppSupabaseClient,
  planId: string,
) {
  const { data, error } = await db.rpc("expire_invitations", {
    plan: planId,
  });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.expire_invitations.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}

export async function rpcReplaceScribe(
  db: AppSupabaseClient,
  nominationId: string,
  newScribeId: string,
  expiry?: string | null,
) {
  const { data, error } = await db.rpc("replace_scribe", {
    nomination: nominationId,
    new_scribe: newScribeId,
    ...(expiry ? { expiry } : {}),
  });
  if (error) return { ok: false as const, error: mapDatabaseError(error) };
  const parsed = rpcResults.replace_scribe.safeParse(data);
  if (!parsed.success) return parseFailed();
  return { ok: true as const, data: parsed.data };
}
