import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import {
  suggestFaqs,
  type FallbackKey,
  type PolicyBundle,
} from "@/lib/assistant/policy-faq";
import {
  evaluateAssistantScope,
  getOutOfScopeRefusal,
  type ScopeIntent,
} from "@/lib/assistant/scope";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import type { AppSupabaseClient } from "@/lib/supabase/rpc";
import { uuidSchema } from "@/lib/validation/rpc";

export const assistantRequestSchema = z.object({
  message: z.string().trim().min(1).max(600),
  locale: z.enum(["en", "bn"]).default("en"),
  planId: uuidSchema.optional(),
  candidateLevel: z.enum(CANDIDATE_LEVELS).optional(),
  scribeEducationLevel: z.enum(EDUCATION_LEVELS).optional(),
  requestedSlot: z.enum(["PRIMARY", "BACKUP"]).optional(),
});

export type AssistantRequest = z.infer<typeof assistantRequestSchema>;

export interface AssistantCitation {
  title: string;
  issueDate: string;
  section: string;
  url: string;
}

export interface AssistantResponsePayload {
  mode: "AI_WITH_TOOLS" | "DETERMINISTIC_FALLBACK" | "SCOPE_REFUSAL";
  status: "ANSWER" | "SAFE_ABSTENTION" | "OUT_OF_SCOPE";
  reply: string;
  toolsUsed: string[];
  citations: AssistantCitation[];
  faqSuggestions: PolicyBundle["topics"];
  faqMode?: "live" | "saved";
  intent?: ScopeIntent;
  fallbackKey?: FallbackKey;
  notice?: string | null;
  nextSteps?: Array<{ phase: string; item: string; review: boolean }>;
  urgent?: boolean;
  demoOnly?: boolean;
}

/**
 * Immediate polite refusal for out-of-scope requests.
 * Runs zero model calls and zero database RPCs.
 */
export function buildOutOfScopeResponse(
  locale: "en" | "bn",
): AssistantResponsePayload {
  return {
    mode: "SCOPE_REFUSAL",
    status: "OUT_OF_SCOPE",
    reply: getOutOfScopeRefusal(locale),
    toolsUsed: [],
    citations: [],
    faqSuggestions: [],
  };
}

/**
 * Grounded, read-only deterministic assistant backed strictly by the caller's
 * session-scoped migration 016 RPCs and fixed FAQ suggestions (migration 017).
 *
 * Fixed FAQ suggestions are returned separately and never fed to the LLM.
 */
export async function handleDeterministicAssistant(
  db: AppSupabaseClient,
  role: "STUDENT" | "SCRIBE" | "ADMIN",
  input: AssistantRequest,
  bundle: PolicyBundle,
  faqMode: "live" | "saved",
  initialNotice: string | null = null,
): Promise<AssistantResponsePayload> {
  const scope = evaluateAssistantScope(input.message);
  if (scope.decision === "OUT_OF_SCOPE") {
    return buildOutOfScopeResponse(input.locale);
  }

  if (scope.decision === "DISALLOWED_ACTION") {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "SAFE_ABSTENTION",
      reply: bundle.fallbacks[scope.fallbackKey],
      toolsUsed: [],
      citations: [],
      faqSuggestions: [],
      faqMode,
      fallbackKey: scope.fallbackKey,
      notice: initialNotice,
    };
  }

  const toolsUsed: string[] = [];
  const citations: AssistantCitation[] = [];
  const faqSuggestions = suggestFaqs(bundle, input.message);

  const linkRes = await callCoordinationRpc(db, "get_official_link", {});
  toolsUsed.push("get_official_link");
  const officialLink = linkRes.ok ? linkRes.data : null;
  if (officialLink) {
    citations.push({
      title: officialLink.title,
      issueDate: officialLink.issue_date,
      section: officialLink.section,
      url: officialLink.url,
    });
  }

  // 1. Deterministic academic ceiling check when both levels are provided.
  if (input.candidateLevel && input.scribeEducationLevel) {
    const checkRes = await callCoordinationRpc(db, "check_academic_limit", {
      candidate: input.candidateLevel,
      qualification: input.scribeEducationLevel,
    });
    toolsUsed.push("check_academic_limit");

    if (checkRes.ok && "section" in checkRes.data) {
      citations.push({
        title: checkRes.data.title,
        issueDate: checkRes.data.issue_date,
        section: checkRes.data.section,
        url: checkRes.data.source_url,
      });
      const result = checkRes.data.result;
      const reply =
        result === "WITHIN"
          ? `Academic check (${input.candidateLevel} vs ${input.scribeEducationLevel}): WITHIN the draft policy ceiling (max: ${checkRes.data.maximum ?? "review required"}). Formal approval remains strictly with the examination authority.`
          : result === "EXCEEDS"
            ? `Academic check (${input.candidateLevel} vs ${input.scribeEducationLevel}): EXCEEDS the draft policy ceiling (max: ${checkRes.data.maximum ?? "review required"}). Please choose a candidate within the permitted qualification level.`
            : bundle.fallbacks.unknown;
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: result === "UNKNOWN" ? "SAFE_ABSTENTION" : "ANSWER",
        reply,
        toolsUsed,
        citations,
        faqSuggestions,
        faqMode,
        intent: scope.intent,
        notice: checkRes.data.demo_only ? bundle.fallbacks.demo : initialNotice,
        demoOnly: checkRes.data.demo_only,
      };
    }
  }

  // 2. Plan-specific next steps (or prompt to select a plan).
  if (scope.intent === "OWN_PLAN") {
    if (role !== "STUDENT" || !input.planId) {
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: "SAFE_ABSTENTION",
        reply: bundle.fallbacks.plan,
        toolsUsed,
        citations,
        faqSuggestions,
        faqMode,
        intent: scope.intent,
        fallbackKey: "plan",
        notice: initialNotice,
      };
    }

    const nextRes = await callCoordinationRpc(db, "get_my_next_steps", {
      plan: input.planId,
    });
    toolsUsed.push("get_my_next_steps");

    if (nextRes.ok) {
      const { summary, pending } = nextRes.data;
      const pendingText =
        pending.length === 0
          ? input.locale === "bn"
            ? "কোনো বাকি থাকা চেকলিস্ট আইটেম পাওয়া যায়নি।"
            : "No pending checklist items were returned."
          : input.locale === "bn"
            ? `আপনার ${pending.length}টি বাকি থাকা আইটেম পর্যালোচনা বা সম্পন্ন করতে হবে।`
            : `You have ${pending.length} pending item(s) to review or complete.`;
      const urgentText = summary.urgent ? ` ${bundle.fallbacks.urgent}` : "";
      const reply =
        input.locale === "bn"
          ? `অগ্রগতি: ${summary.progress.done}/${summary.progress.required}টি আবশ্যক কাজ সম্পন্ন। প্রস্তুত হিসেবে রিপোর্টকৃত: ${summary.progress.reported_ready ? "হ্যাঁ (শিক্ষার্থী-রিপোর্টকৃত)" : "এখনো নয়"}। ${pendingText}${urgentText}`
          : `Progress: ${summary.progress.done}/${summary.progress.required} required items completed. Reported ready: ${summary.progress.reported_ready ? "Yes (student-reported)" : "Not yet"}. ${pendingText}${urgentText}`;
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: "ANSWER",
        reply,
        toolsUsed,
        citations,
        faqSuggestions,
        faqMode,
        intent: scope.intent,
        notice: initialNotice,
        nextSteps: pending,
        urgent: summary.urgent,
      };
    }
  }

  // 3. Student match availability summary (counts only, no identities).
  if (role === "STUDENT" && input.planId && scope.intent === "DISCOVERY") {
    const matchRes = await callCoordinationRpc(
      db,
      "get_match_availability_summary",
      {
        plan: input.planId,
        requested_slot: input.requestedSlot ?? "PRIMARY",
      },
    );
    toolsUsed.push("get_match_availability_summary");

    if (matchRes.ok) {
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: "ANSWER",
        reply:
          input.locale === "bn"
            ? `${input.requestedSlot ?? "PRIMARY"} স্লটের জন্য ${matchRes.data.matches} জন যোগ্য ও ফাঁকা শ্রুতিলেখক পাওয়া গেছে (সর্বোচ্চ সীমা ${matchRes.data.limit})। কোনো ব্যক্তিগত পরিচয় বা নম্বর দেখানো হয়নি।`
            : `Found ${matchRes.data.matches} eligible, available scribe match(es) (capped at ${matchRes.data.limit}) for the ${input.requestedSlot ?? "PRIMARY"} slot. No personal identities or contacts are exposed here.`,
        toolsUsed,
        citations,
        faqSuggestions,
        faqMode,
        intent: scope.intent,
        notice: initialNotice,
      };
    }
  }

  // 4. Human-reviewed policy search (returns [] until passages are approved).
  const searchRes = await callCoordinationRpc(db, "search_policy", {
    query_text: input.message.slice(0, 120),
    locale_code: input.locale,
  });
  toolsUsed.push("search_policy");

  if (searchRes.ok && searchRes.data.length > 0) {
    const top = searchRes.data[0]!;
    citations.push({
      title: top.title,
      issueDate: top.issue_date,
      section: top.section_ref,
      url: top.source_url,
    });
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "ANSWER",
      reply: top.reviewed_text,
      toolsUsed,
      citations,
      faqSuggestions,
      faqMode,
      intent: scope.intent,
      notice: initialNotice,
    };
  }

  // 5. Safe abstention — surface unreviewed demo FAQ suggestions separately.
  const fallbackKey: FallbackKey =
    faqSuggestions.length > 0 ? "clarify" : "unknown";
  return {
    mode: "DETERMINISTIC_FALLBACK",
    status: "SAFE_ABSTENTION",
    reply: bundle.fallbacks[fallbackKey],
    toolsUsed,
    citations,
    faqSuggestions,
    faqMode,
    intent: scope.intent,
    fallbackKey,
    notice: initialNotice ?? bundle.fallbacks.demo,
  };
}
