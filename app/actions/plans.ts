"use server";

import { requireActionProfile } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  createExamPlanSchema,
  examSessionSchema,
  updateExamPlanSchema,
  type ExamPlanRecord,
  type ExamSessionRecord,
} from "@/lib/validation/exam-plan";
import { uuidSchema } from "@/lib/validation/rpc";

/**
 * Phase 3/4 Exam Plan & Session Server Actions (auth + Zod validated).
 * Database calls will be wired once the DB owner confirms migration 007+ RPCs.
 */

const PENDING_DB_RPC: ActionResult<never> = {
  ok: false,
  error: {
    code: "NOT_IMPLEMENTED",
    message:
      "Waiting for database owner RPC in migration 007+. See docs/BACKEND_CONTRACTS.md.",
  },
};

export async function listMyExamPlans(): Promise<
  ActionResult<ExamPlanRecord[]>
> {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;
  return PENDING_DB_RPC;
}

export async function getExamPlanById(
  planId: unknown,
): Promise<ActionResult<ExamPlanRecord>> {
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

  return PENDING_DB_RPC;
}

export async function createExamPlan(
  rawInput: unknown,
): Promise<ActionResult<ExamPlanRecord>> {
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

  return PENDING_DB_RPC;
}

export async function updateExamPlan(
  rawInput: unknown,
): Promise<ActionResult<ExamPlanRecord>> {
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

  return PENDING_DB_RPC;
}

export async function upsertExamSession(
  rawInput: unknown,
): Promise<ActionResult<ExamSessionRecord>> {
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

  return PENDING_DB_RPC;
}
