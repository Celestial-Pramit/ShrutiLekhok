import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import {
  suggestFaqs,
  type FallbackKey,
  type PolicyBundle,
} from "@/lib/assistant/policy-faq";
import { hasSensitiveData } from "@/lib/assistant/privacy";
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

function formatAcademicReply(
  locale: "en" | "bn",
  result: "WITHIN" | "EXCEEDS" | "UNKNOWN",
  candidate: string,
  qualification: string,
  maximum: string | null,
  unknownFallback: string,
): string {
  if (result === "UNKNOWN") return unknownFallback;

  if (locale === "bn") {
    const maxLabel = maximum ?? "কর্তৃপক্ষের যাচাই প্রয়োজন";
    if (result === "WITHIN") {
      return `যোগ্যতা যাচাই (${candidate} বনাম ${qualification}): খসড়া নীতিমালার সীমার মধ্যে (সর্বোচ্চ: ${maxLabel})। চূড়ান্ত অনুমোদন কেবল পরীক্ষা কর্তৃপক্ষ দেবেন।`;
    }
    return `যোগ্যতা যাচাই (${candidate} বনাম ${qualification}): খসড়া নীতিমালার সর্বোচ্চ সীমা (${maxLabel}) অতিক্রম করেছে। অনুগ্রহ করে অনুমোদিত যোগ্যতার মধ্যে একজন শ্রুতিলেখক নির্বাচন করুন।`;
  }

  const maxLabel = maximum ?? "authority review required";
  if (result === "WITHIN") {
    return `Academic check (${candidate} vs ${qualification}): WITHIN the draft policy ceiling (max: ${maxLabel}). Formal approval remains strictly with the examination authority.`;
  }
  return `Academic check (${candidate} vs ${qualification}): EXCEEDS the draft policy ceiling (max: ${maxLabel}). Please choose a candidate within the permitted qualification level.`;
}

/**
 * Grounded, read-only deterministic assistant backed strictly by the caller's
 * session-scoped migration 016 RPCs and fixed FAQ suggestions (v2, migration 018).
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

  // Privacy guard: refuse messages containing emails, phones, NIDs, or tokens.
  if (hasSensitiveData(input.message)) {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "SAFE_ABSTENTION",
      reply: bundle.fallbacks.privacy,
      toolsUsed: [],
      citations: [],
      faqSuggestions: [],
      faqMode,
      fallbackKey: "privacy",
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
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: result === "UNKNOWN" ? "SAFE_ABSTENTION" : "ANSWER",
        reply: formatAcademicReply(
          input.locale,
          result,
          input.candidateLevel,
          input.scribeEducationLevel,
          checkRes.data.maximum,
          bundle.fallbacks.unknown,
        ),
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

  // 2. Plan-specific next steps (or localized prompt to select a plan).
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
            ? "কোনো বাকি থাকা চেকলিস্ট আইটেম পাওয়া যায়নি।"
            : "No pending checklist items were returned."
          : input.locale === "bn"
            ? `আপনার ${pending.length}টি বাকি থাকা আইটেম পর্যালোচনা বা সম্পন্ন করতে হবে।`
            : `You have ${pending.length} pending item(s) to review or complete.`;
      const urgentText = summary.urgent ? ` ${bundle.fallbacks.urgent}` : "";
      const reply =
        input.locale === "bn"
          ? `অগ্রগতি: ${summary.progress.done}/${summary.progress.required}টি আবশ্যক কাজ সম্পন্ন। প্রস্তুত হিসেবে রিপোর্টকৃত: ${summary.progress.reported_ready ? "হ্যাঁ (শিক্ষার্থী-রিপোর্টকৃত)" : "এখনো নয়"}। ${pendingText}${urgentText}`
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

    // Inaccessible / foreign plan ID: safe localized abstention.
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "SAFE_ABSTENTION",
      reply:
        input.locale === "bn"
          ? "নির্বাচিত পরীক্ষার প্ল্যানটি পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।"
          : "The selected exam plan was not found or is not accessible to your account.",
      toolsUsed,
      citations,
      faqSuggestions,
      faqMode,
      intent: scope.intent,
      fallbackKey: "plan",
      notice: initialNotice,
    };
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
            ? `${input.requestedSlot ?? "PRIMARY"} স্লটের জন্য ${matchRes.data.matches} জন যোগ্য ও ফাঁকা শ্রুতিলেখক পাওয়া গেছে (সর্বোচ্চ সীমা ${matchRes.data.limit})। কোনো ব্যক্তিগত পরিচয় বা নম্বর দেখানো হয়নি।`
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

  // 4. Direct deterministic guidance for official form resource (Schedule 2, pages 6–8).
  if (scope.intent === "OFFICIAL_RESOURCE" && officialLink) {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "ANSWER",
      reply:
        input.locale === "bn"
          ? "মূল সরকারি আবেদন ফরম (তফসিল ২) নিচের পিডিএফের ৬–৮ নম্বর পৃষ্ঠায় রয়েছে। এটি ডাউনলোড করে শ্রুতিলেখক অ্যাপের বাইরে নিজ দায়িত্বে পূরণ করুন।"
          : "The original official application form (Schedule 2) is on pages 6–8 of the linked policy PDF. Download and complete it independently outside ShrutiLekhok.",
      toolsUsed,
      citations: [
        ...citations,
        {
          title: officialLink.title,
          issueDate: officialLink.issue_date,
          section: "Schedule 2 · PDF pages 6–8",
          url: `${officialLink.url.split("#")[0]}#page=6`,
        },
      ],
      faqSuggestions,
      faqMode,
      intent: scope.intent,
      notice: initialNotice ?? bundle.fallbacks.demo,
    };
  }

  // 5. Human-reviewed policy search (returns [] until passages are approved).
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

  // 6. Safe abstention — surface unreviewed demo FAQ suggestions separately.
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
