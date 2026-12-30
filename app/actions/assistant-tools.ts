"use server";

import { unstable_noStore as noStore } from "next/cache";
import { z } from "zod";
import {
  getFaqBundle,
  type PolicyBundle,
  type PolicyLocale,
} from "@/lib/assistant/policy-faq";
import { requireActionProfile } from "@/lib/auth/session";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/supabase/types-contract";
import {
  checkAcademicLimitSchema,
  matchAvailabilitySummarySchema,
  searchPolicySchema,
} from "@/lib/validation/coordination";
import { uuidSchema } from "@/lib/validation/rpc";

const localeSchema = z.enum(["bn", "en"]);

/**
 * Fetches the bilingual FAQ bundle via public.get_policy_faqs (migration 017)
 * and safely falls back to the saved bundle on invalid payload or timeout.
 * Never send this bundle to the LLM model.
 */
export async function getPolicyFaqs(
  rawLocale: unknown,
): Promise<
  ActionResult<{
    mode: "live" | "saved";
    bundle: PolicyBundle;
    notice: string | null;
  }>
> {
  noStore();
  const auth = await requireActionProfile();
  if (!auth.ok) return auth;

  const parsedLocale = localeSchema.safeParse(rawLocale);
  if (!parsedLocale.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Locale must be 'bn' or 'en'.",
      },
    };
  }

  const locale: PolicyLocale = parsedLocale.data;
  const db = await createClient();
  const { data, error } = await db.rpc("get_policy_faqs", {
    locale_code: locale,
  });

  if (error?.code === "42501") {
    return {
      ok: false,
      error: {
        code: "FORBIDDEN",
        message: "You do not have permission to access policy FAQs.",
      },
    };
  }

  const { bundle, mode } = getFaqBundle(locale, error ? undefined : data);
  const notice =
    error?.code === "PT429"
      ? bundle.fallbacks.limited
      : mode === "saved"
        ? bundle.fallbacks.offline
        : null;

  return { ok: true, data: { mode, bundle, notice } };
}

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
