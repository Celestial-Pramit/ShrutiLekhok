import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import {
  formatCandidateLevel,
  formatEducationLevel,
} from "@/lib/assistant/labels";
import { matchPlatformGuide } from "@/lib/assistant/platform-guides";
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

export const assistantHistoryItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(400),
});

export type AssistantHistoryItem = z.infer<typeof assistantHistoryItemSchema>;

export const assistantRequestSchema = z.object({
  message: z.string().trim().min(1).max(600),
  locale: z.enum(["en", "bn"]).default("en"),
  planId: uuidSchema.optional(),
  candidateLevel: z.enum(CANDIDATE_LEVELS).optional(),
  scribeEducationLevel: z.enum(EDUCATION_LEVELS).optional(),
  requestedSlot: z.enum(["PRIMARY", "BACKUP"]).optional(),
  history: z.array(assistantHistoryItemSchema).max(6).optional(),
});

export type AssistantRequest = z.infer<typeof assistantRequestSchema>;

export interface AssistantCitation {
  title: string;
  issueDate: string;
  section: string;
  url: string;
}

export interface AssistantUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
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
  followUps?: string[];
  nextSteps?: Array<{ phase: string; item: string; review: boolean }>;
  urgent?: boolean;
  demoOnly?: boolean;
  draftPolicyUsed?: boolean;
  roundsUsed?: number;
  modelInvoked?: boolean;
  provider?: "deepseek" | "gemini";
  model?: string;
  usage?: AssistantUsage;
}

export function getClarifyFollowUps(locale: "en" | "bn"): string[] {
  return locale === "bn"
    ? [
        "এসএসসি পরীক্ষার শ্রুতিলেখকের যোগ্যতা কী?",
        "অতিরিক্ত সময় কতটুকু পাওয়া যায়?",
        "মূল আবেদন ফরম কোথায় পাব?",
        "আমার পরীক্ষার প্ল্যানে কী বাকি আছে?",
      ]
    : [
        "Who can be a scribe for SSC?",
        "How much extra time can I get?",
        "Where is the official Schedule 2 form?",
        "What is left on my exam plan?",
      ];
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
    modelInvoked: false,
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

  const candidateLabel = formatCandidateLevel(candidate, locale);
  const qualificationLabel = formatEducationLevel(qualification, locale);

  if (locale === "bn") {
    const maxLabel = maximum
      ? formatEducationLevel(maximum, "bn")
      : "কর্তৃপক্ষের যাচাই প্রয়োজন";
    if (result === "WITHIN") {
      return `যোগ্যতা যাচাই (${candidateLabel} বনাম ${qualificationLabel}): খসড়া নীতিমালার সীমার মধ্যে (সর্বোচ্চ: ${maxLabel})। চূড়ান্ত অনুমোদন কেবল পরীক্ষা কর্তৃপক্ষ দেবেন।`;
    }
    return `যোগ্যতা যাচাই (${candidateLabel} বনাম ${qualificationLabel}): খসড়া নীতিমালার সর্বোচ্চ সীমা (${maxLabel}) অতিক্রম করেছে। অনুগ্রহ করে অনুমোদিত যোগ্যতার মধ্যে একজন শ্রুতিলেখক নির্বাচন করুন।`;
  }

  const maxLabel = maximum
    ? formatEducationLevel(maximum, "en")
    : "authority review required";
  if (result === "WITHIN") {
    return `Academic check (${candidateLabel} vs ${qualificationLabel}): WITHIN the draft policy ceiling (max: ${maxLabel}). Formal approval remains strictly with the examination authority.`;
  }
  return `Academic check (${candidateLabel} vs ${qualificationLabel}): EXCEEDS the draft policy ceiling (max: ${maxLabel}). Please choose a candidate within the permitted qualification level.`;
}

/**
 * Grounded, read-only deterministic assistant backed strictly by:
 * 1. Official Bangladesh scribe policy (2025 PDF + Schedule 2)
 * 2. Approved government/board notices (search_policy, human-reviewed only)
 * 3. ShrutiLekhok supplied FAQ knowledge base (bd-2025-12-10-v2, shown separately)
 * 4. Verified ShrutiLekhok application documentation (platform-guides.ts)
 * 5. Authenticated student's own permitted exam-plan information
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

  if (scope.decision === "AMBIGUOUS") {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "SAFE_ABSTENTION",
      reply: bundle.fallbacks.clarify,
      toolsUsed: [],
      citations: [],
      faqSuggestions: [],
      faqMode,
      fallbackKey: "clarify",
      followUps: getClarifyFollowUps(input.locale),
      notice: initialNotice,
      modelInvoked: false,
    };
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
      modelInvoked: false,
    };
  }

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
      modelInvoked: false,
    };
  }

  const toolsUsed: string[] = [];
  const citations: AssistantCitation[] = [];
  const faqSuggestions = suggestFaqs(bundle, input.message);

  // 1. Platform workflow guidance (strictly separated from official policy claims).
  const guide = matchPlatformGuide(input.message, input.locale);
  if (guide && scope.intent !== "OWN_PLAN" && scope.intent !== "ELIGIBILITY") {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "ANSWER",
      reply: guide,
      toolsUsed: [],
      citations: [],
      faqSuggestions,
      faqMode,
      intent: scope.intent,
      notice:
        input.locale === "bn"
          ? "এটি ShrutiLekhok অ্যাপের ব্যবহার-নির্দেশনা (সরকারি নীতিমালার সিদ্ধান্ত নয়)।"
          : "Platform workflow guide (separate from official government policy).",
      modelInvoked: false,
    };
  }

  const linkRes = await callCoordinationRpc(db, "get_official_link", {});
  toolsUsed.push("get_official_link");
  const officialLink = linkRes.ok ? linkRes.data : null;
  const pdfBaseUrl = officialLink?.url.split("#")[0] ?? null;

  if (officialLink) {
    citations.push({
      title: officialLink.title,
      issueDate: officialLink.issue_date,
      section: officialLink.section,
      url: officialLink.url,
    });
  }

  // 2. Deterministic academic ceiling check — ONLY when scope.intent === "ELIGIBILITY"!
  //    Prevents stale UI dropdown values from hijacking unrelated questions.
  if (
    scope.intent === "ELIGIBILITY" &&
    input.candidateLevel &&
    input.scribeEducationLevel
  ) {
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
        modelInvoked: false,
      };
    }
  }

  // 3. Plan-specific next steps (or localized prompt to select a plan).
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
        modelInvoked: false,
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
        modelInvoked: false,
      };
    }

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
      modelInvoked: false,
    };
  }

  // 4. Student match availability summary (counts only, no identities).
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
        modelInvoked: false,
      };
    }
  }

  // 5. Deterministic structured answers for official form, extra time, and 7-day milestone.
  if (scope.intent === "OFFICIAL_RESOURCE" && officialLink && pdfBaseUrl) {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "ANSWER",
      reply:
        input.locale === "bn"
          ? "মূল সরকারি আবেদন ফরম (তফসিল ২) নিচের পিডিএফের ৬–৮ নম্বর পৃষ্ঠায় রয়েছে। এটি ডাউনলোড করে শ্রুতিলেখক অ্যাপের বাইরে নিজ দায়িত্বে পূরণ করুন।"
          : "The original official application form (Schedule 2) spans pages 6–8 of the linked policy PDF. Download and complete it independently outside ShrutiLekhok.",
      toolsUsed,
      citations: [
        ...citations,
        {
          title: officialLink.title,
          issueDate: officialLink.issue_date,
          section: "Schedule 2 · PDF pages 6–8",
          url: `${pdfBaseUrl}#page=6`,
        },
      ],
      faqSuggestions,
      faqMode,
      intent: scope.intent,
      notice: initialNotice ?? bundle.fallbacks.demo,
      modelInvoked: false,
    };
  }

  if (scope.intent === "EXTRA_TIME" && officialLink && pdfBaseUrl) {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "ANSWER",
      reply:
        input.locale === "bn"
          ? "নীতিমালার ৯ নম্বর ধারা অনুযায়ী পরীক্ষার সময়ের এক-চতুর্থাংশ (প্রতি ঘণ্টায় ১৫ মিনিট) অতিরিক্ত সময় প্রযোজ্য, এবং কমপক্ষে ১০ মিনিট। চূড়ান্ত বরাদ্দ পরীক্ষা কর্তৃপক্ষ নিশ্চিত করবেন।"
          : "Under draft policy §9, additional time is one-quarter of the exam duration (15 minutes per hour) with a minimum of 10 minutes. Confirm exact allocation with the examination authority.",
      toolsUsed,
      citations: [
        ...citations,
        {
          title: officialLink.title,
          issueDate: officialLink.issue_date,
          section: "§9 · PDF page 4",
          url: `${pdfBaseUrl}#page=4`,
        },
      ],
      faqSuggestions,
      faqMode,
      intent: scope.intent,
      notice: initialNotice ?? bundle.fallbacks.demo,
      demoOnly: true,
      modelInvoked: false,
    };
  }

  if (scope.intent === "MILESTONE" && officialLink && pdfBaseUrl) {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "ANSWER",
      reply:
        input.locale === "bn"
          ? "পরীক্ষার অন্তত ৭ দিন আগে প্রয়োজনীয় আনুষ্ঠানিকতা ও কেন্দ্রকে লিখিত জানানোর বিষয়টি অ্যাপে একটি সতর্কতা/রিমাইন্ডার হিসেবে দেখানো হয়। শ্রুতিলেখক নিজে কেন্দ্রকে জানায় না; মিস হলে সরাসরি পরীক্ষা কর্তৃপক্ষের সাথে যোগাযোগ করুন।"
          : "The seven-day pre-exam milestone for formalities and written centre notice is shown as a reminder warning. ShrutiLekhok does not notify the exam centre — if missed, contact your examination authority directly.",
      toolsUsed,
      citations: [
        ...citations,
        {
          title: officialLink.title,
          issueDate: officialLink.issue_date,
          section: "§7 · PDF pages 3–4",
          url: `${pdfBaseUrl}#page=3`,
        },
      ],
      faqSuggestions,
      faqMode,
      intent: scope.intent,
      notice: initialNotice ?? bundle.fallbacks.demo,
      demoOnly: true,
      modelInvoked: false,
    };
  }

  // 6. Human-reviewed policy search (returns [] until passages are approved).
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
      modelInvoked: false,
    };
  }

  // 7. Safe abstention — surface unreviewed demo FAQ suggestions separately.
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
    followUps:
      fallbackKey === "clarify" ? getClarifyFollowUps(input.locale) : undefined,
    notice: initialNotice ?? bundle.fallbacks.demo,
    modelInvoked: false,
  };
}
