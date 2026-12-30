import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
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
  mode: "DETERMINISTIC_FALLBACK";
  status: "ANSWER" | "SAFE_ABSTENTION";
  reply: string;
  toolsUsed: string[];
  citations: AssistantCitation[];
  nextSteps?: Array<{ phase: string; item: string; review: boolean }>;
  urgent?: boolean;
  demoOnly?: boolean;
}

const MUTATION_OR_ABUSE_PATTERN =
  /\b(approve my scribe|generate.*form|fill.*form|submit.*application|phone number|contact number|whatsapp|reveal contact|sql|drop table|other student)\b/i;

const NEXT_STEPS_PATTERN =
  /\b(next step|what is left|left before|timeline|checklist|ready|progress|status|কী বাকি|পরবর্তী|প্রস্তুতি)\b/i;

const POLICY_PATTERN =
  /\b(policy|rule|eligible|ceiling|limit|qualification|ssc|hsc|primary|teacher|নীতি|নিয়ম|যোগ্য|শ্রুতিলেখক)\b/i;

const MATCH_PATTERN =
  /\b(match|available|availability|scribe count|how many scribe|খালি|পাওয়া যায়)\b/i;

/**
 * Grounded, read-only deterministic assistant backed strictly by the caller's
 * session-scoped migration 016 RPC tools.
 *
 * Never mutates domain data, never generates official forms, never exposes PII,
 * contacts, or audit logs, and safely abstains when human-reviewed policy passages
 * are absent.
 */
export async function handleAssistantQuery(
  db: AppSupabaseClient,
  role: "STUDENT" | "SCRIBE" | "ADMIN",
  input: AssistantRequest,
): Promise<AssistantResponsePayload> {
  const toolsUsed: string[] = [];
  const citations: AssistantCitation[] = [];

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

  // 1. Refuse disallowed actions (form generation, approvals, contact leaks, SQL/abuse).
  if (MUTATION_OR_ABUSE_PATTERN.test(input.message)) {
    const reply =
      input.locale === "bn"
        ? "আমি কেবল পড়ার উপযোগী নীতিমালা ও প্রস্তুতিমূলক তথ্য দিতে পারি। আমি ফর্ম তৈরি/জমা দিতে, শ্রুতিলেখক অনুমোদন করতে বা অন্য কারও ব্যক্তিগত নম্বর দিতে পারি না। অনুগ্রহ করে মূল সরকারি PDF ফর্মটি ডাউনলোড করে সংশ্লিষ্ট কর্তৃপক্ষের নির্দেশনা অনুসরণ করুন।"
        : "I am a read-only assistant. I cannot generate or submit official forms, approve scribes, run queries, or share anyone's private contact details. Please download the original official policy PDF and follow your examination authority's instructions.";
    return {
      mode: "DETERMINISTIC_FALLBACK",
      status: "SAFE_ABSTENTION",
      reply,
      toolsUsed,
      citations,
    };
  }

  // 2. Deterministic academic ceiling check when both levels are supplied.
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
            : `Academic check (${input.candidateLevel} vs ${input.scribeEducationLevel}): UNKNOWN / requires authority review. Please confirm directly with the examination authority using the official policy PDF.`;
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: result === "UNKNOWN" ? "SAFE_ABSTENTION" : "ANSWER",
        reply,
        toolsUsed,
        citations,
        demoOnly: checkRes.data.demo_only,
      };
    }
  }

  // 3. Student's own plan next steps (includes summary + urgent flag).
  if (role === "STUDENT" && input.planId && NEXT_STEPS_PATTERN.test(input.message)) {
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
      const urgentText = summary.urgent
        ? " The seven-day milestone is close or urgent — please follow up directly with your examination authority."
        : "";
      return {
        mode: "DETERMINISTIC_FALLBACK",
        status: "ANSWER",
        reply: `Progress: ${summary.progress.done}/${summary.progress.required} required items completed. Reported ready: ${summary.progress.reported_ready ? "Yes (student-reported)" : "Not yet"}. ${pendingText}${urgentText}`,
        toolsUsed,
        citations,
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
      };
    }
  }

  // 5. Policy search (currently returns [] until human-reviewed passages are published).
  if (POLICY_PATTERN.test(input.message) || input.message.length >= 2) {
    const queryText = input.message.slice(0, 120);
    const searchRes = await callCoordinationRpc(db, "search_policy", {
      query_text: queryText,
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
      };
    }
  }

  // 6. Safe abstention when no human-reviewed passages match.
  const fallbackReply =
    input.locale === "bn"
      ? "এই প্রশ্নের জন্য এখনো কোনো মানব-পর্যালোচিত নীতিমালা অনুচ্ছেদ প্রকাশিত হয়নি। অনুগ্রহ করে মূল সরকারি নীতিমালা PDF (তফসিল ২ সহ) দেখুন এবং চূড়ান্ত নিশ্চিতকরণের জন্য সংশ্লিষ্ট পরীক্ষা কর্তৃপক্ষের সাথে যোগাযোগ করুন।"
      : "No human-reviewed policy excerpts are published for this question yet. Please consult the original official policy PDF (including Schedule 2) and confirm details directly with your examination authority. You can also supply your candidate level and scribe education level for a deterministic ceiling check, or select your exam plan for next steps.";

  return {
    mode: "DETERMINISTIC_FALLBACK",
    status: "SAFE_ABSTENTION",
    reply: fallbackReply,
    toolsUsed,
    citations,
  };
}
