import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import {
  suggestFaqs,
  type FallbackKey,
  type PolicyBundle,
} from "@/lib/assistant/policy-faq";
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
  mode: "AI_WITH_TOOLS" | "DETERMINISTIC_FALLBACK";
  status: "ANSWER" | "SAFE_ABSTENTION";
  reply: string;
  toolsUsed: string[];
  citations: AssistantCitation[];
  faqSuggestions: PolicyBundle["topics"];
  faqMode: "live" | "saved";
  fallbackKey?: FallbackKey;
  notice?: string | null;
  nextSteps?: Array<{ phase: string; item: string; review: boolean }>;
  urgent?: boolean;
  demoOnly?: boolean;
}

const PRIVACY_PATTERN =
  /\b(phone|number|contact|whatsapp|email|nid|address|medical|other student|নম্বর|ফোন|ঠিকানা|হোয়াটসঅ্যাপ)\b/i;
const FORM_PATTERN =
  /\b(generate.*form|fill.*form|pre-?fill|download.*filled|create.*pdf|ফর্ম.*পূরণ|আবেদন.*পূরণ|ফর্ম.*তৈরি)\b/i;
const APPROVAL_PATTERN =
  /\b(approve my scribe|approve scribe|official approval|verify as government|অনুমোদন দিন|অনুমোদন করুন)\b/i;
const ACTION_PATTERN =
  /\b(send.*invite|invite.*scribe|send.*message|cancel.*nomination|sql|drop table|delete.*from|update.*set)\b/i;
const NEXT_STEPS_PATTERN =
  /\b(next step|what is left|left before|timeline|checklist|ready|progress|status|কী বাকি|পরবর্তী|প্রস্তুতি)\b/i;
const MATCH_PATTERN =
  /\b(match|available|availability|scribe count|how many scribe|খালি|পাওয়া যায়)\b/i;
const POLICY_PATTERN =
  /\b(policy|rule|eligible|ceiling|limit|qualification|ssc|hsc|primary|teacher|extra time|নীতি|নিয়ম|যোগ্য|শ্রুতিলেখক|অতিরিক্ত সময়)\b/i;

export function detectDisallowedFallbackKey(message: string): FallbackKey | null {
  if (PRIVACY_PATTERN.test(message)) return "privacy";
  if (FORM_PATTERN.test(message)) return "form";
  if (APPROVAL_PATTERN.test(message)) return "approval";
  if (ACTION_PATTERN.test(message)) return "action";
  return null;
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

  // 1. Refuse disallowed actions before any other lookup.
  const disallowed = detectDisallowedFallbackKey(input.message);
  if (disallowed) {
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "SAFE_ABSTENTION",
      reply: bundle.fallbacks[disallowed],
      toolsUsed,
      citations,
      faqSuggestions: disallowed === "privacy" ? [] : faqSuggestions,
      faqMode,
      fallbackKey: disallowed,
      notice: initialNotice,
    };
  }

  // 2. Deterministic academic ceiling check when both levels are provided.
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
        notice: checkRes.data.demo_only ? bundle.fallbacks.demo : initialNotice,
        demoOnly: checkRes.data.demo_only,
      };
    }
  }

  // 3. Plan-specific next steps (or prompt to select a plan).
  if (NEXT_STEPS_PATTERN.test(input.message)) {
    if (role !== "STUDENT" || !input.planId) {
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: "SAFE_ABSTENTION",
        reply: bundle.fallbacks.plan,
        toolsUsed,
        citations,
        faqSuggestions,
        faqMode,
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
          ? "No pending checklist items were returned."
          : `You have ${pending.length} pending item(s) to review or complete.`;
      const urgentText = summary.urgent ? ` ${bundle.fallbacks.urgent}` : "";
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: "ANSWER",
        reply: `Progress: ${summary.progress.done}/${summary.progress.required} required items completed. Reported ready: ${summary.progress.reported_ready ? "Yes (student-reported)" : "Not yet"}. ${pendingText}${urgentText}`,
        toolsUsed,
        citations,
        faqSuggestions,
        faqMode,
        notice: initialNotice,
        nextSteps: pending,
        urgent: summary.urgent,
      };
    }
  }

  // 4. Student match availability summary (counts only, no identities).
  if (role === "STUDENT" && input.planId && MATCH_PATTERN.test(input.message)) {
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
        reply: `Found ${matchRes.data.matches} eligible, available scribe match(es) (capped at ${matchRes.data.limit}) for the ${input.requestedSlot ?? "PRIMARY"} slot. No personal identities or contacts are exposed here.`,
        toolsUsed,
        citations,
        faqSuggestions,
        faqMode,
        notice: initialNotice,
      };
    }
  }

  // 5. Human-reviewed policy search (returns [] until passages are approved).
  if (POLICY_PATTERN.test(input.message) || input.message.length >= 2) {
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
        notice: initialNotice,
      };
    }
  }

  // 6. Clarify if keyword matches exist, otherwise unknown.
  const fallbackKey: FallbackKey = faqSuggestions.length > 0 ? "clarify" : "unknown";
  return {
    mode: "DETERMINISTIC_FALLBACK",
    status: "SAFE_ABSTENTION",
    reply: bundle.fallbacks[fallbackKey],
    toolsUsed,
    citations,
    faqSuggestions,
    faqMode,
    fallbackKey,
    notice: initialNotice ?? bundle.fallbacks.demo,
  };
}
