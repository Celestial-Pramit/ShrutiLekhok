"use server";

import { unstable_noStore as noStore } from "next/cache";
import { requireActionProfile } from "@/lib/auth/session";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import { createClient } from "@/lib/supabase/server";
import {
  reportAccommodationSchema,
  reportMilestoneSchema,
  reportSubmissionSchema,
} from "@/lib/validation/coordination";
import { uuidSchema } from "@/lib/validation/rpc";

export async function reportSubmission(rawInput: unknown) {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = reportSubmissionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message ?? "Invalid submission report data.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "report_submission", {
    plan: parsed.data.planId,
    submitted_on: parsed.data.submittedOn,
    ...(parsed.data.office !== undefined ? { office: parsed.data.office } : {}),
    ...(parsed.data.method !== undefined ? { method: parsed.data.method } : {}),
    ...(parsed.data.referenceNo !== undefined
      ? { reference_no: parsed.data.referenceNo }
      : {}),
  });
}

export async function reportMilestone(rawInput: unknown) {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = reportMilestoneSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid seven-day milestone outcome.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "report_milestone", {
    plan: parsed.data.planId,
    outcome: parsed.data.outcome,
  });
}

export async function reportAccommodation(rawInput: unknown) {
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = reportAccommodationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid accommodation outcome.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "report_accommodation", {
    plan: parsed.data.planId,
    outcome: parsed.data.outcome,
  });
}

export async function getDecisionHistory(nominationId: unknown) {
  noStore();
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = uuidSchema.safeParse(nominationId);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid nomination identifier.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "get_decision_history", {
    nomination: parsed.data,
  });
}
