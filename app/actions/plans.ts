"use server";

import { requireActionProfile } from "@/lib/auth/session";
import type { Json } from "@/lib/supabase/database.types";
import {
  rpcGetMyArchivedPlans,
  type ArchivedPlanSummary,
} from "@/lib/supabase/extras-rpc";
import {
  rpcArchiveExamPlan,
  rpcCreateExamPlan,
  rpcGetExamPlan,
  rpcGetMyExamPlans,
  rpcRemoveExamSession,
  rpcUpdateExamPlan,
  rpcUpsertExamSession,
} from "@/lib/supabase/rpc";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  createExamPlanSchema,
  examSessionSchema,
  removeExamSessionSchema,
  updateExamPlanSchema,
  type ExamPlanDetail,
  type ExamPlanSummary,
} from "@/lib/validation/exam-plan";
import { uuidSchema } from "@/lib/validation/rpc";

export async function listMyExamPlans(): Promise<
  ActionResult<ExamPlanSummary[]>
> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const db = await createClient();
  const result = await rpcGetMyExamPlans(db);
  if (!result.ok) return result;

  return {
    ok: true,
    data: result.data.map((p) => ({
      id: p.id,
      examName: p.exam_name,
      candidateLevel: p.candidate_level,
      districtCode: p.district_code,
      scheduleComplete: p.schedule_complete,
      createdAt: p.created_at,
    })),
  };
}

export async function listMyArchivedPlans(): Promise<
  ActionResult<ArchivedPlanSummary[]>
> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const db = await createClient();
  return rpcGetMyArchivedPlans(db);
}

export async function getExamPlanById(
  planId: unknown,
): Promise<ActionResult<ExamPlanDetail | null>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = uuidSchema.safeParse(planId);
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
  const result = await rpcGetExamPlan(db, parsed.data);
  if (!result.ok) return result;
  if (!result.data) return { ok: true, data: null };

  const p = result.data;
  return {
    ok: true,
    data: {
      id: p.id,
      studentUserId: auth.data.id,
      policyVersionId: p.policy_version_id,
      candidateLevel: p.candidate_level,
      examType: p.exam_type,
      examName: p.exam_name,
      examAuthority: p.exam_authority,
      examBoard: p.exam_board,
      districtCode: p.district_code,
      centreName: p.centre_name,
      examLocation: p.exam_location,
      accommodationRequests: p.accommodation_requests,
      reportedAccommodationOutcome: p.reported_accommodation_outcome,
      aggregateOptIn: p.aggregate_opt_in,
      scheduleComplete: p.schedule_complete,
      submissionDate: p.submission_date,
      submissionOffice: p.submission_office,
      submissionMethod: p.submission_method,
      submissionReference: p.submission_reference,
      milestoneOutcome: p.milestone_outcome,
      archivedAt: p.archived_at,
      createdAt: p.created_at,
      sessions: p.sessions.map((s) => ({
        id: s.id,
        examPlanId: p.id,
        startAt: s.start_at,
        endAt: s.end_at,
        plannedExtraMinutes: s.planned_extra_minutes,
      })),
    },
  };
}

export async function createExamPlan(
  rawInput: unknown,
): Promise<ActionResult<{ planId: string }>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = createExamPlanSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid exam plan data.",
      },
    };
  }

  const d = parsed.data;
  const details: Record<string, Json> = {
    candidate_level: d.candidateLevel,
    exam_type: d.examType,
    exam_name: d.examName,
    exam_authority: d.examAuthority,
    district_code: d.districtCode,
  };
  if (d.examBoard !== undefined) details.exam_board = d.examBoard;
  if (d.centreName !== undefined) details.centre_name = d.centreName;
  if (d.examLocation !== undefined) details.exam_location = d.examLocation;
  if (d.accommodationRequests !== undefined) {
    details.accommodation_requests = d.accommodationRequests;
  }
  if (d.aggregateOptIn !== undefined) {
    details.aggregate_opt_in = d.aggregateOptIn;
  }
  if (d.scheduleComplete !== undefined) {
    details.schedule_complete = d.scheduleComplete;
  }

  const db = await createClient();
  const result = await rpcCreateExamPlan(db, details);
  if (!result.ok) return result;
  return { ok: true, data: { planId: result.data } };
}

export async function updateExamPlan(
  rawInput: unknown,
): Promise<ActionResult<{ planId: string }>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = updateExamPlanSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid exam plan update.",
      },
    };
  }

  const d = parsed.data;
  const details: Record<string, Json> = {};
  if (d.candidateLevel !== undefined) details.candidate_level = d.candidateLevel;
  if (d.examType !== undefined) details.exam_type = d.examType;
  if (d.examName !== undefined) details.exam_name = d.examName;
  if (d.examAuthority !== undefined) details.exam_authority = d.examAuthority;
  if (d.examBoard !== undefined) details.exam_board = d.examBoard;
  if (d.districtCode !== undefined) details.district_code = d.districtCode;
  if (d.centreName !== undefined) details.centre_name = d.centreName;
  if (d.examLocation !== undefined) details.exam_location = d.examLocation;
  if (d.accommodationRequests !== undefined) {
    details.accommodation_requests = d.accommodationRequests;
  }
  if (d.aggregateOptIn !== undefined) {
    details.aggregate_opt_in = d.aggregateOptIn;
  }
  if (d.scheduleComplete !== undefined) {
    details.schedule_complete = d.scheduleComplete;
  }

  const db = await createClient();
  const result = await rpcUpdateExamPlan(db, d.planId, details);
  if (!result.ok) return result;
  return { ok: true, data: { planId: result.data } };
}

export async function archiveExamPlan(
  planId: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = uuidSchema.safeParse(planId);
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
  return rpcArchiveExamPlan(db, parsed.data);
}

export async function upsertExamSession(
  rawInput: unknown,
): Promise<ActionResult<{ sessionId: string }>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = examSessionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid exam session interval.",
      },
    };
  }

  const db = await createClient();
  const result = await rpcUpsertExamSession(db, {
    plan: parsed.data.planId,
    starts: parsed.data.startAt,
    ends: parsed.data.endAt,
    extra_minutes: parsed.data.plannedExtraMinutes,
    ...(parsed.data.sessionId ? { session_id: parsed.data.sessionId } : {}),
  });
  if (!result.ok) return result;
  return { ok: true, data: { sessionId: result.data } };
}

export async function removeExamSession(
  rawInput: unknown,
): Promise<ActionResult<null>> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = removeExamSessionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid session removal request.",
      },
    };
  }

  const db = await createClient();
  return rpcRemoveExamSession(db, parsed.data.planId, parsed.data.sessionId);
}
