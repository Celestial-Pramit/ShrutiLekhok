"use server";

import { requireActionProfile } from "@/lib/auth/session";
import {
  rpcExpireInvitations,
  rpcGetInvitationDetails,
  rpcGetMyInvitations,
  rpcGetPlanNominations,
  rpcReplaceScribe,
} from "@/lib/supabase/rpc";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  expireInvitationsSchema,
  getInvitationDetailsSchema,
  listMyInvitationsSchema,
  listPlanNominationsSchema,
  replaceScribeSchema,
  type InvitationDetail,
  type ScribeInvitationItem,
  type StudentNominationItem,
} from "@/lib/validation/inbox";

function mapInvitationItem(row: {
  association_id: string;
  invitation_id: string;
  conversation_id: string | null;
  slot: ScribeInvitationItem["slot"];
  association_status: ScribeInvitationItem["associationStatus"];
  invitation_status: ScribeInvitationItem["invitationStatus"];
  sent_at: string;
  expires_at: string | null;
  responded_at: string | null;
  confirmation_status: ScribeInvitationItem["confirmationStatus"];
  availability_status: ScribeInvitationItem["availabilityStatus"];
  authority_status: ScribeInvitationItem["authorityStatus"];
  authority_reported_at: string | null;
  candidate_level: ScribeInvitationItem["candidateLevel"];
  district_code: string;
  session_count?: number;
  first_session_start?: string | null;
  last_session_end?: string | null;
  total_extra_minutes?: number;
}): ScribeInvitationItem {
  return {
    nominationId: row.association_id,
    invitationId: row.invitation_id,
    conversationId: row.conversation_id,
    slot: row.slot,
    associationStatus: row.association_status,
    invitationStatus: row.invitation_status,
    createdAt: row.sent_at,
    expiresAt: row.expires_at,
    respondedAt: row.responded_at,
    confirmationStatus: row.confirmation_status,
    availabilityStatus: row.availability_status,
    authorityStatus: row.authority_status,
    authorityReportedAt: row.authority_reported_at,
    candidateLevel: row.candidate_level,
    districtCode: row.district_code,
    ...(row.session_count !== undefined ? { sessionCount: row.session_count } : {}),
    ...(row.first_session_start !== undefined ? { firstSessionStart: row.first_session_start } : {}),
    ...(row.last_session_end !== undefined ? { lastSessionEnd: row.last_session_end } : {}),
    ...(row.total_extra_minutes !== undefined ? { totalExtraMinutes: row.total_extra_minutes } : {}),
  };
}

function isActiveItem(item: ScribeInvitationItem): boolean {
  return (
    item.associationStatus === "CURRENT" &&
    item.invitationStatus !== "EXPIRED"
  );
}

/**
 * Scribe inbox (pages of 50). Omits student identity, plan ID, custom exam name, and location.
 */
export async function listMyInvitations(
  rawInput: unknown = {},
): Promise<ActionResult<ScribeInvitationItem[]>> {
  const auth = await requireActionProfile("SCRIBE");
  if (!auth.ok) return auth;

  const parsed = listMyInvitationsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid invitation pagination parameters.",
      },
    };
  }

  const db = await createClient();
  const result = await rpcGetMyInvitations(db, parsed.data.pageOffset);
  if (!result.ok) return result;

  const items = result.data.map(mapInvitationItem);
  return {
    ok: true,
    data: parsed.data.includeHistory ? items : items.filter(isActiveItem),
  };
}

/**
 * Student nominations list for a specific owned exam plan.
 */
export async function listPlanNominations(
  rawInput: unknown,
): Promise<ActionResult<StudentNominationItem[]>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = listPlanNominationsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid exam plan nomination query.",
      },
    };
  }

  const db = await createClient();
  const result = await rpcGetPlanNominations(db, parsed.data.planId);
  if (!result.ok) return result;

  const items: StudentNominationItem[] = result.data.map((row) => ({
    ...mapInvitationItem(row),
    examPlanId: row.plan_id,
    scribeUserId: row.scribe_user_id,
    scribeDisplayName: row.display_name,
  }));

  return {
    ok: true,
    data: parsed.data.includeHistory ? items : items.filter(isActiveItem),
  };
}

export async function getInvitationDetails(
  rawInput: unknown,
): Promise<ActionResult<InvitationDetail | null>> {
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = getInvitationDetailsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid nomination identifier.",
      },
    };
  }

  const db = await createClient();
  const result = await rpcGetInvitationDetails(db, parsed.data.nominationId);
  if (!result.ok) return result;
  if (!result.data) return { ok: true, data: null };

  const d = result.data;
  return {
    ok: true,
    data: {
      ...mapInvitationItem(d),
      sessions: d.sessions.map((s) => ({
        id: s.id,
        examPlanId: "",
        startAt: s.start_at,
        endAt: s.end_at,
        plannedExtraMinutes: s.planned_extra_minutes,
      })),
    },
  };
}

export async function expirePlanInvitations(
  rawInput: unknown,
): Promise<ActionResult<{ expiredCount: number }>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = expireInvitationsSchema.safeParse(rawInput);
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
  const result = await rpcExpireInvitations(db, parsed.data.planId);
  if (!result.ok) return result;
  return { ok: true, data: { expiredCount: result.data } };
}

export async function replaceNominatedScribe(
  rawInput: unknown,
): Promise<ActionResult<{ associationId: string }>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = replaceScribeSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid scribe replacement request.",
      },
    };
  }

  const db = await createClient();
  const result = await rpcReplaceScribe(
    db,
    parsed.data.nominationId,
    parsed.data.newScribeId,
    parsed.data.expiry,
  );
  if (!result.ok) return result;
  return { ok: true, data: { associationId: result.data } };
}
