"use server";

import { unstable_noStore as noStore } from "next/cache";
import { requireActionProfile } from "@/lib/auth/session";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import { createClient } from "@/lib/supabase/server";
import {
  checkAcademicLimitSchema,
  matchAvailabilitySummarySchema,
  searchPolicySchema,
} from "@/lib/validation/coordination";
import { uuidSchema } from "@/lib/validation/rpc";

/**
 * Read-only, caller-scoped assistant tools backed by migration 016 RPCs.
 * Never exposes audit logs, raw plans, private messages, or contact numbers.
 */

export async function searchPolicy(rawInput: unknown) {
  noStore();
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = searchPolicySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid policy search query.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "search_policy", {
    query_text: parsed.data.queryText,
    locale_code: parsed.data.localeCode,
  });
}

export async function getOfficialPolicyLink() {
  noStore();
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const db = await createClient();
  return callCoordinationRpc(db, "get_official_link", {});
}

export async function checkAcademicLimit(rawInput: unknown) {
  noStore();
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsed = checkAcademicLimitSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid academic qualification check input.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "check_academic_limit", {
    candidate: parsed.data.candidate,
    qualification: parsed.data.qualification,
  });
}

export async function getMyPlanSummary(planId: unknown) {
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
  return callCoordinationRpc(db, "get_my_plan_summary", { plan: parsed.data });
}

export async function getMyNextSteps(planId: unknown) {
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
  return callCoordinationRpc(db, "get_my_next_steps", { plan: parsed.data });
}

export async function getMatchAvailabilitySummary(rawInput: unknown) {
  noStore();
  const auth = await requireActionProfile("STUDENT");
  if (!auth.ok) return auth;

  const parsed = matchAvailabilitySummarySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid availability summary query.",
      },
    };
  }

  const db = await createClient();
  return callCoordinationRpc(db, "get_match_availability_summary", {
    plan: parsed.data.planId,
    requested_slot: parsed.data.requestedSlot,
  });
}
