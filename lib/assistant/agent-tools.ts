import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import type { AssistantCitation } from "@/lib/assistant/deterministic";
import { PLATFORM_GUIDES } from "@/lib/assistant/platform-guides";
import type { PolicyBundle } from "@/lib/assistant/policy-faq";
import { callCoordinationRpc } from "@/lib/supabase/coordination-rpc";
import { rpcDistrictBands, type AppSupabaseClient } from "@/lib/supabase/rpc";

export const MAX_TOOL_OUTPUT_BYTES = 2048;
export const MAX_PREFETCH_BYTES = 4096;

export interface AgentToolContext {
  db: AppSupabaseClient;
  role: "STUDENT" | "SCRIBE" | "ADMIN";
  locale: "en" | "bn";
  selectedPlanId?: string;
  bundle: PolicyBundle;
}

export interface AgentToolState {
  toolsUsed: string[];
  citations: AssistantCitation[];
  evidenceChunks: string[];
  allowedUrls: Set<string>;
  seenCalls: Set<string>;
  toolCallsUsed: number;
  draftPolicyUsed: boolean;
  nextSteps?: Array<{ phase: string; item: string; review: boolean }>;
  urgent?: boolean;
}

export function createAgentToolState(): AgentToolState {
  return {
    toolsUsed: [],
    citations: [],
    evidenceChunks: [],
    allowedUrls: new Set<string>(),
    seenCalls: new Set<string>(),
    toolCallsUsed: 0,
    draftPolicyUsed: false,
  };
}

interface ExtraPolicyNote {
  id: string;
  page: number;
  section: string;
  keywords: string[];
  en: { question: string; answer: string };
  bn: { question: string; answer: string };
}

// Additional visually audited clauses from the 8-page Dhaka Board PDF (2025-12-10).
const EXTRA_POLICY_NOTES: readonly ExtraPolicyNote[] = [
  {
    id: "duties",
    page: 3,
    section: "§6",
    keywords: [
      "duty",
      "duties",
      "responsibility",
      "read question",
      "diagram",
      "roll number",
      "exam day",
      "দায়িত্ব",
      "কাজ",
      "চিত্র",
      "রোল",
    ],
    en: {
      question: "What are a scribe's responsibilities during the exam?",
      answer:
        "Under §6 (PDF p. 3), a scribe must read questions accurately, write the candidate's dictated answers verbatim, fill roll/registration/name fields accurately, explain diagram-based questions for visually impaired candidates, and follow all exam centre rules.",
    },
    bn: {
      question: "পরীক্ষা চলাকালীন শ্রুতিলেখকের দায়িত্ব কী?",
      answer:
        "ধারা ৬ (পিডিএফ পৃষ্ঠা ৩) অনুযায়ী শ্রুতিলেখক প্রশ্ন নির্ভুলভাবে পড়ে শোনাবেন, পরীক্ষার্থীর বলা উত্তর হুবহু লিখবেন, রোল/রেজিস্ট্রেশন/নাম সঠিকভাবে পূরণ করবেন, দৃষ্টিপ্রতিবন্ধী পরীক্ষার্থীকে চিত্রসম্বলিত প্রশ্ন ব্যাখ্যা করবেন এবং কেন্দ্রের সব নিয়ম মানবেন।",
    },
  },
  {
    id: "honorarium",
    page: 5,
    section: "§13",
    keywords: [
      "honorarium",
      "payment",
      "paid",
      "money",
      "fee",
      "remuneration",
      "certificate",
      "সম্মানী",
      "পারিতোষিক",
      "টাকা",
      "সনদপত্র",
    ],
    en: {
      question: "Are authority-appointed scribes paid or given a certificate?",
      answer:
        "Under §13 (PDF p. 5), the examination authority is expected to pay honorarium/remuneration from the exam budget for scribes it appoints and issue appreciation certificates after exams. ShrutiLekhok itself has no payments.",
    },
    bn: {
      question: "শ্রুতিলেখকরা কি সম্মানী বা সনদপত্র পান?",
      answer:
        "ধারা ১৩ (পিডিএফ পৃষ্ঠা ৫) অনুযায়ী কর্তৃপক্ষ কর্তৃক নিযুক্ত শ্রুতিলেখকদের পরীক্ষার বাজেট থেকে সম্মানী/পারিতোষিক ও পরীক্ষা শেষে সনদপত্র দেওয়ার বিধান রয়েছে। ShrutiLekhok অ্যাপে কোনো পেমেন্ট ব্যবস্থা নেই।",
    },
  },
  {
    id: "grievance",
    page: 5,
    section: "§14(1)",
    keywords: [
      "complaint",
      "grievance",
      "unfair",
      "dispute",
      "fraud",
      "irregularity",
      "অভিযোগ",
      "প্রতারণা",
      "অসঙ্গতি",
      "৭ কর্মদিবস",
    ],
    en: {
      question: "How can irregularities or grievances be reported?",
      answer:
        "Under §14(1) (PDF p. 5), any affected party may complain to the relevant office, directorate, or ministry; complaints should be resolved within 7 working days. Proven fraud in nomination or exam writing may cancel the exam under §14(3).",
    },
    bn: {
      question: "কোনো অসঙ্গতি বা প্রতারণা হলে কোথায় অভিযোগ করবেন?",
      answer:
        "ধারা ১৪(১) (পিডিএফ পৃষ্ঠা ৫) অনুযায়ী সংশ্লিষ্ট দপ্তর/অধিদপ্তর/মন্ত্রণালয়ে অভিযোগ করা যাবে এবং ৭ কর্মদিবসের মধ্যে নিষ্পত্তির কথা বলা আছে। ধারা ১৪(৩) অনুযায়ী প্রতারণা প্রমাণিত হলে পরীক্ষা বাতিলসহ আইনি ব্যবস্থা নেওয়া যাবে।",
    },
  },
];

// Common EN/BN/legacy spelling aliases -> canonical district_code
const DISTRICT_ALIASES = new Map<string, string>([
  ["chittagong", "CHATTOGRAM"],
  ["chattogram", "CHATTOGRAM"],
  ["চট্টগ্রাম", "CHATTOGRAM"],
  ["comilla", "CUMILLA"],
  ["cumilla", "CUMILLA"],
  ["কুমিল্লা", "CUMILLA"],
  ["barisal", "BARISHAL"],
  ["barishal", "BARISHAL"],
  ["বরিশাল", "BARISHAL"],
  ["jessore", "JASHORE"],
  ["jashore", "JASHORE"],
  ["যশোর", "JASHORE"],
  ["bogra", "BOGURA"],
  ["bogura", "BOGURA"],
  ["বগুড়া", "BOGURA"],
  ["dhaka", "DHAKA"],
  ["ঢাকা", "DHAKA"],
  ["sylhet", "SYLHET"],
  ["সিলেট", "SYLHET"],
  ["rajshahi", "RAJSHAHI"],
  ["রাজশাহী", "RAJSHAHI"],
  ["khulna", "KHULNA"],
  ["খুলনা", "KHULNA"],
  ["rangpur", "RANGPUR"],
  ["রংপুর", "RANGPUR"],
  ["mymensingh", "MYMENSINGH"],
  ["ময়মনসিংহ", "MYMENSINGH"],
  ["gazipur", "GAZIPUR"],
  ["গাজীপুর", "GAZIPUR"],
  ["narayanganj", "NARAYANGANJ"],
  ["নারায়ণগঞ্জ", "NARAYANGANJ"],
  ["coxsbazar", "COXS_BAZAR"],
  ["cox's bazar", "COXS_BAZAR"],
  ["coxs bazar", "COXS_BAZAR"],
  ["কক্সবাজার", "COXS_BAZAR"],
  ["noakhali", "NOAKHALI"],
  ["নোয়াখালী", "NOAKHALI"],
  ["tangail", "TANGAIL"],
  ["টাঙ্গাইল", "TANGAIL"],
  ["dinajpur", "DINAJPUR"],
  ["দিনাজপুর", "DINAJPUR"],
  ["faridpur", "FARIDPUR"],
  ["ফরিদপুর", "FARIDPUR"],
  ["pabna", "PABNA"],
  ["পাবনা", "PABNA"],
  ["kushtia", "KUSHTIA"],
  ["কুষ্টিয়া", "KUSHTIA"],
]);

const PLATFORM_OVERVIEW: Record<"en" | "bn", string> = {
  en: "ShrutiLekhok is a policy-aware scribe coordination workspace for Bangladesh public and class examinations (SDG 10.2). Students create exam plans (/student/plans/new), discover eligible verified scribes (/student/plans/[id]/matches), invite Primary + optional Backup scribes privately, confirm conflict-free bookings (PostgreSQL btree_gist), message privately (/messages/[conversationId]), track student-managed timelines, and record student-reported authority decisions. ShrutiLekhok never generates, fills, or submits official Schedule 2 forms, has no payments, and is not a government API.",
  bn: "ShrutiLekhok হলো বাংলাদেশের পাবলিক ও শ্রেণি পরীক্ষার জন্য নীতিমালা-সম্মত শ্রুতিলেখক সমন্বয় প্ল্যাটফর্ম (SDG 10.2)। শিক্ষার্থীরা পরীক্ষার প্ল্যান তৈরি (/student/plans/new), যোগ্য ও যাচাইকৃত শ্রুতিলেখক খোঁজা (/student/plans/[id]/matches), ব্যক্তিগতভাবে PRIMARY ও ঐচ্ছিক BACKUP আমন্ত্রণ, কনফার্মেশন, প্রাইভেট মেসেজিং (/messages/[conversationId]) এবং টাইমলাইন ট্র্যাক করতে পারেন। এটি কখনো সরকারি ফরম পূরণ/জমা দেয় না, কোনো পেমেন্ট নেয় না এবং সরকারি API-এর সাথে যুক্ত নয়।",
};

const PRIVACY_OVERVIEW: Record<"en" | "bn", string> = {
  en: "Privacy & safety in ShrutiLekhok: (1) No public student requests — invitations are private. (2) Phone/WhatsApp contact stays hidden before the scribe accepts, the student confirms, and both enable contact consent; canceling/replacing revokes future access. (3) In-app messaging is participant-only with block and report controls. (4) District heatmap (/heatmap) shows only published, privacy-suppressed 14-day synthetic bands. (5) Emails, phones, NIDs, and tokens are blocked before any external AI call. (6) Scribe impact cards contain zero student names, exam dates, or identifiers.",
  bn: "ShrutiLekhok-এর গোপনীয়তা ও নিরাপত্তা: (১) কোনো পাবলিক শিক্ষার্থী অনুরোধ নেই — আমন্ত্রণ ব্যক্তিগত। (২) শ্রুতিলেখক গ্রহণ, শিক্ষার্থী কনফার্ম ও উভয়ের সম্মতির আগে ফোন/হোয়াটসঅ্যাপ নম্বর লুকানো থাকে; বাতিল/বদলালে ভবিষ্যৎ প্রবেশাধিকার বন্ধ হয়। (৩) মেসেজিং শুধু দুইজনের মধ্যে সীমাবদ্ধ, ব্লক ও রিপোর্ট সুবিধাসহ। (৪) হিটম্যাপে (/heatmap) শুধু প্রকাশিত ও গোপনীয়তা-সংরক্ষিত ১৪ দিনের ব্যান্ড দেখানো হয়। (৫) ইমেইল, ফোন, NID ও টোকেন বাহ্যিক AI কলে যাওয়ার আগেই ব্লক করা হয়। (৬) ইমপ্যাক্ট কার্ডে কোনো শিক্ষার্থীর নাম বা পরিচয় থাকে না।",
};

const ADMIN_OVERVIEW: Record<"en" | "bn", string> = {
  en: "Platform administrators (app-level moderators, NOT government officials) review scribe verification requests at /admin/verification (NEEDS_MORE_INFO, VERIFIED, etc.), review moderation reports at /admin/reports without reading full private transcripts, and inspect audit history at /admin/audit. Platform verification is NOT official examination authority approval.",
  bn: "প্ল্যাটফর্ম অ্যাডমিনরা (অ্যাপ পর্যায়ের মডারেটর, সরকারি কর্মকর্তা নন) /admin/verification পাতায় শ্রুতিলেখক যাচাইকরণ, /admin/reports পাতায় অভিযোগ পর্যালোচনা (ব্যক্তিগত চ্যাট না পড়েই) এবং /admin/audit পাতায় অডিট হিস্ট্রি দেখেন। প্ল্যাটফর্ম যাচাইকরণ কখনো সরকারি কর্তৃপক্ষের অনুমোদন নয়।",
};

const GUIDE_TOPIC_ENUM = [
  "overview",
  "invite_scribe",
  "find_backup",
  "create_plan",
  "become_scribe",
  "update_availability",
  "contact_confirmed",
  "report_problem",
  "share_impact",
  "privacy_rules",
  "admin_verification",
] as const;

export const EXTRA_TIME_FORMULA_SCHEMA = z
  .object({
    exam_duration_minutes: z.number().int().min(10).max(600),
  })
  .strict();

export function calculateExtraTime(examDurationMinutes: number) {
  const exactQuarter = examDurationMinutes / 4;
  const minimumApplied = exactQuarter < 10;
  const allocatedMinutes = minimumApplied ? 10 : exactQuarter;
  return {
    exam_duration_minutes: examDurationMinutes,
    minutes_per_hour: 60,
    extra_minutes_per_hour: 15,
    fraction: "1/4",
    percentage: "25%",
    minimum_minutes: 10,
    one_quarter_minutes: exactQuarter,
    allocated_minutes: allocatedMinutes,
    total_with_extra_minutes: examDurationMinutes + allocatedMinutes,
    minimum_applied: minimumApplied,
    section: "§9(1)",
    pdf_page: 4,
    rule: "§9(1) PDF p. 4: one-quarter (25%, 15 minutes per 60-minute hour), proportional under 1 hour, minimum 10 minutes",
    note: "Confirm final rounding and approved duration with the examination authority.",
  };
}

function normalizeDistrictToken(raw: string): string {
  return raw
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200b-\u200d]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function resolveDistrictQuery(raw: string): string {
  const norm = normalizeDistrictToken(raw);
  return DISTRICT_ALIASES.get(norm) ?? norm.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
}

function safeSliceQuery(raw: string): string | null {
  const cleaned = raw.normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 100);
  return cleaned.length >= 2 ? cleaned : null;
}

function canonicalCallKey(name: string, args: Record<string, unknown>): string {
  const sorted = Object.keys(args)
    .sort()
    .reduce<Record<string, unknown>>((acc, k) => {
      acc[k] = args[k];
      return acc;
    }, {});
  return `${name}:${JSON.stringify(sorted)}`;
}

function truncateJson(payload: unknown, maxBytes = MAX_TOOL_OUTPUT_BYTES): string {
  const serialized = JSON.stringify(payload);
  if (Buffer.byteLength(serialized, "utf8") <= maxBytes) return serialized;
  return JSON.stringify({
    truncated: true,
    preview: serialized.slice(0, Math.floor(maxBytes * 0.75)),
  });
}

function addCitation(state: AgentToolState, citation: AssistantCitation) {
  const exists = state.citations.some(
    (c) => c.url === citation.url && c.section === citation.section,
  );
  if (!exists) state.citations.push(citation);
  state.allowedUrls.add(citation.url.split("#")[0]!.toLowerCase());
}

function scoreTokens(haystack: string, query: string): number {
  const h = haystack.normalize("NFC").toLowerCase();
  const q = query.normalize("NFC").toLowerCase();
  if (h.includes(q)) return 25;
  const words = q.split(/[\s,?.!।;:]+/).filter((w) => w.length >= 2);
  let score = 0;
  for (const w of words) {
    if (h.includes(w)) score += w.length >= 4 ? 4 : 2;
  }
  return score;
}

export interface ToolSpec<TArgs extends Record<string, unknown> = Record<string, unknown>> {
  name: string;
  description: string;
  readOnly: true;
  jsonSchema: Record<string, unknown>;
  schema: z.ZodType<TArgs>;
  execute: (
    args: TArgs,
    ctx: AgentToolContext,
    state: AgentToolState,
  ) => Promise<unknown>;
}

function registerTool<TArgs extends Record<string, unknown>>(
  spec: ToolSpec<TArgs>,
): ToolSpec<Record<string, unknown>> {
  if (spec.readOnly !== true) {
    throw new Error(`Tool ${spec.name} must be readOnly: true`);
  }
  return spec as unknown as ToolSpec<Record<string, unknown>>;
}

const searchPolicySpec = registerTool({
  name: "search_policy",
  description:
    "Search Bangladesh Scribe Service Policy 2025 (Schedule 1 ceilings, Schedule 2 form/attachments, eligibility, backup, extra time, devices, seating, duties, honorarium, 7-working-day grievance).",
  readOnly: true,
  schema: z.object({ query: z.string().trim().min(2).max(100) }).strict(),
  jsonSchema: {
    type: "object",
    properties: {
      query: { type: "string", description: "Short EN/BN/Banglish search phrase" },
    },
    required: ["query"],
    additionalProperties: false,
  },
  async execute({ query }, ctx, state) {
    // 1. Prefer doubly human-reviewed passages from Supabase first.
    const liveRes = await callCoordinationRpc(ctx.db, "search_policy", {
      query_text: query.slice(0, 120),
      locale_code: ctx.locale,
    });
    if (liveRes.ok && liveRes.data.length > 0) {
      for (const row of liveRes.data) {
        addCitation(state, {
          title: row.title,
          issueDate: row.issue_date,
          section: row.section_ref,
          url: row.source_url,
        });
      }
      return {
        review_status: "HUMAN_REVIEWED",
        matches: liveRes.data.map((r) => ({
          section: r.section_ref,
          text: r.reviewed_text,
          url: r.source_url,
        })),
      };
    }

    // 2. Fallback to audited v2 reference bundle + verified extra PDF clauses (honestly labeled as draft).
    const candidates: Array<{
      score: number;
      id: string;
      page: number;
      section: string;
      question: string;
      answer: string;
      href: string;
    }> = [];

    for (const t of ctx.bundle.topics) {
      const text = `${t.id} ${t.section} ${t.question} ${t.answer} ${t.keywords.join(" ")}`;
      const score = scoreTokens(text, query);
      if (score > 0) {
        candidates.push({
          score,
          id: t.id,
          page: t.page,
          section: t.section,
          question: t.question,
          answer: t.answer,
          href: t.href,
        });
      }
    }

    for (const note of EXTRA_POLICY_NOTES) {
      const copy = note[ctx.locale];
      const text = `${note.id} ${note.section} ${copy.question} ${copy.answer} ${note.keywords.join(" ")}`;
      const score = scoreTokens(text, query);
      if (score > 0) {
        candidates.push({
          score,
          id: note.id,
          page: note.page,
          section: note.section,
          question: copy.question,
          answer: copy.answer,
          href: `${ctx.bundle.source_url}#page=${note.page}`,
        });
      }
    }

    const top = candidates
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    if (top.length > 0) {
      state.draftPolicyUsed = true;
      for (const item of top) {
        addCitation(state, {
          title: ctx.bundle.title,
          issueDate: ctx.bundle.issue_date,
          section: `${item.section} (p. ${item.page})`,
          url: item.href,
        });
      }
    }

    return {
      review_status: "DRAFT_PENDING_HUMAN_REVIEW",
      source_url: ctx.bundle.source_url,
      issue_date: ctx.bundle.issue_date,
      matches: top.map(({ id, page, section, question, answer, href }) => ({
        id,
        pdf_page: page,
        section,
        question,
        answer,
        href,
      })),
    };
  },
});

const checkAcademicLimitSpec = registerTool({
  name: "check_academic_limit",
  description:
    "Deterministically check whether a scribe's education level meets Schedule 1 maximum for a candidate's exam level (never guess limits).",
  readOnly: true,
  schema: z
    .object({
      candidate_level: z.enum(CANDIDATE_LEVELS),
      scribe_education_level: z.enum(EDUCATION_LEVELS),
    })
    .strict(),
  jsonSchema: {
    type: "object",
    properties: {
      candidate_level: { type: "string", enum: [...CANDIDATE_LEVELS] },
      scribe_education_level: { type: "string", enum: [...EDUCATION_LEVELS] },
    },
    required: ["candidate_level", "scribe_education_level"],
    additionalProperties: false,
  },
  async execute(args, ctx, state) {
    const res = await callCoordinationRpc(ctx.db, "check_academic_limit", {
      candidate: args.candidate_level,
      qualification: args.scribe_education_level,
    });
    if (!res.ok) return { ok: false, error: res.error.code };
    if ("section" in res.data) {
      addCitation(state, {
        title: res.data.title,
        issueDate: res.data.issue_date,
        section: res.data.section,
        url: res.data.source_url,
      });
    }
    return {
      ok: true,
      candidate_level: args.candidate_level,
      scribe_education_level: args.scribe_education_level,
      ...res.data,
    };
  },
});

const calculateExtraTimeSpec = registerTool({
  name: "calculate_extra_time",
  description:
    "Calculate exact extra examination time server-side using §9(1) (1/4 of duration, 15 min/hour, minimum 10 minutes). Always use this instead of mental math.",
  readOnly: true,
  schema: EXTRA_TIME_FORMULA_SCHEMA,
  jsonSchema: {
    type: "object",
    properties: {
      exam_duration_minutes: {
        type: "integer",
        minimum: 10,
        maximum: 600,
        description: "Standard exam duration in minutes",
      },
    },
    required: ["exam_duration_minutes"],
    additionalProperties: false,
  },
  async execute({ exam_duration_minutes }, ctx, state) {
    addCitation(state, {
      title: ctx.bundle.title,
      issueDate: ctx.bundle.issue_date,
      section: "§9(1) (p. 4)",
      url: `${ctx.bundle.source_url}#page=4`,
    });
    return { ok: true, ...calculateExtraTime(exam_duration_minutes) };
  },
});

const getMyPlanAndStepsSpec = registerTool({
  name: "get_my_plan_and_steps",
  description:
    "Read the signed-in student's currently selected exam plan summary, pending checklist items, active scribe slots, and 7-day urgency flag (pinned server-side; never reads other users).",
  readOnly: true,
  schema: z.object({}).strict(),
  jsonSchema: {
    type: "object",
    properties: {},
    additionalProperties: false,
  },
  async execute(_args, ctx, state) {
    if (ctx.role !== "STUDENT" || !ctx.selectedPlanId) {
      return {
        ok: false,
        error: "student_plan_required",
        note: "User must be signed in as STUDENT with an exam plan selected in the dropdown.",
      };
    }
    const res = await callCoordinationRpc(ctx.db, "get_my_next_steps", {
      plan: ctx.selectedPlanId,
    });
    if (!res.ok) return { ok: false, error: res.error.code };

    const s = res.data.summary;
    const pending = res.data.pending.slice(0, 8);
    state.nextSteps = pending;
    state.urgent = s.urgent;

    // Minimize fields sent to external :free provider (no IDs, emails, contacts, or free-text notes).
    return {
      ok: true,
      candidate_level: s.candidate_level,
      schedule_complete: s.schedule_complete,
      submitted: s.submitted,
      milestone: s.milestone,
      urgent: s.urgent,
      arrangements: s.arrangements.map((a) => ({
        slot: a.slot,
        confirmation: a.confirmation,
        availability: a.availability,
        student_reported_decision: a.student_reported_decision,
      })),
      pending_items: pending,
    };
  },
});

const getMatchAvailabilitySpec = registerTool({
  name: "get_match_availability",
  description:
    "Get the count of eligible verified scribes matching the signed-in student's currently selected exam plan for PRIMARY or BACKUP slot.",
  readOnly: true,
  schema: z.object({ slot: z.enum(["PRIMARY", "BACKUP"]) }).strict(),
  jsonSchema: {
    type: "object",
    properties: {
      slot: { type: "string", enum: ["PRIMARY", "BACKUP"] },
    },
    required: ["slot"],
    additionalProperties: false,
  },
  async execute({ slot }, ctx) {
    if (ctx.role !== "STUDENT" || !ctx.selectedPlanId) {
      return {
        ok: false,
        error: "student_plan_required",
        note: "Select an exam plan as a STUDENT to check matching scribe counts.",
      };
    }
    const res = await callCoordinationRpc(ctx.db, "get_match_availability_summary", {
      plan: ctx.selectedPlanId,
      requested_slot: slot,
    });
    if (!res.ok) return { ok: false, error: res.error.code };
    return { ok: true, slot, ...res.data };
  },
});

const getPlatformGuideSpec = registerTool({
  name: "get_platform_guide",
  description:
    "Get verified ShrutiLekhok workflow instructions, route paths, privacy/WhatsApp rules, impact-card rules, or admin moderation rules (separate from official government policy).",
  readOnly: true,
  schema: z.object({ topic: z.enum(GUIDE_TOPIC_ENUM) }).strict(),
  jsonSchema: {
    type: "object",
    properties: {
      topic: { type: "string", enum: [...GUIDE_TOPIC_ENUM] },
    },
    required: ["topic"],
    additionalProperties: false,
  },
  async execute({ topic }, ctx) {
    if (topic === "overview") {
      return { ok: true, source: "platform_guide", topic, text: PLATFORM_OVERVIEW[ctx.locale] };
    }
    if (topic === "privacy_rules") {
      return { ok: true, source: "platform_guide", topic, text: PRIVACY_OVERVIEW[ctx.locale] };
    }
    if (topic === "admin_verification") {
      return { ok: true, source: "platform_guide", topic, text: ADMIN_OVERVIEW[ctx.locale] };
    }
    const match = PLATFORM_GUIDES.find((g) => g.id === topic);
    if (!match) return { ok: false, error: "unknown_topic" };
    return { ok: true, source: "platform_guide", topic, text: match[ctx.locale] };
  },
});

const getDistrictBandSpec = registerTool({
  name: "get_district_band",
  description:
    "Look up the public privacy-suppressed 14-day illustrative scribe availability band for a Bangladesh district (supports EN/BN and legacy spellings like Chittagong/Comilla).",
  readOnly: true,
  schema: z.object({ district: z.string().trim().min(2).max(40) }).strict(),
  jsonSchema: {
    type: "object",
    properties: {
      district: { type: "string", description: "District name in English or Bangla" },
    },
    required: ["district"],
    additionalProperties: false,
  },
  async execute({ district }, ctx) {
    const res = await rpcDistrictBands(ctx.db);
    if (!res.ok) return { ok: false, error: res.error.code };
    const needle = resolveDistrictQuery(district);
    const exact = res.data.find((d) => d.district_code.toUpperCase() === needle);
    const hits = exact
      ? [exact]
      : res.data
          .filter(
            (d) =>
              d.district_code.toUpperCase().includes(needle) ||
              needle.includes(d.district_code.toUpperCase()),
          )
          .slice(0, 3);
    if (hits.length === 0) {
      return {
        ok: true,
        found: false,
        note: "No matching district found among 64 Bangladesh districts.",
      };
    }
    return {
      ok: true,
      found: true,
      disclaimer: "Illustrative synthetic 14-day privacy-suppressed bands.",
      districts: hits.map((d) => ({
        district_code: d.district_code,
        window_start: d.window_start,
        window_end: d.window_end,
        demand_band: d.demand_band,
        supply_band: d.supply_band,
        gap_band: d.gap_band,
        suppressed: d.suppressed,
      })),
    };
  },
});

export const AGENT_TOOL_REGISTRY: readonly ToolSpec[] = [
  searchPolicySpec,
  checkAcademicLimitSpec,
  calculateExtraTimeSpec,
  getMyPlanAndStepsSpec,
  getMatchAvailabilitySpec,
  getPlatformGuideSpec,
  getDistrictBandSpec,
];

export function getOpenAiToolDefinitions() {
  return AGENT_TOOL_REGISTRY.map((t) => ({
    type: "function" as const,
    function: {
      name: t.name,
      description: t.description,
      parameters: t.jsonSchema,
    },
  }));
}

export async function executeRegisteredTool(
  name: string,
  rawArgs: unknown,
  ctx: AgentToolContext,
  state: AgentToolState,
  options?: { isPrefetch?: boolean; maxToolCalls?: number },
): Promise<{ ok: boolean; duplicate?: boolean; outputJson: string }> {
  const maxCalls = options?.maxToolCalls ?? 8;
  const spec = AGENT_TOOL_REGISTRY.find((t) => t.name === name);
  if (!spec) {
    return {
      ok: false,
      outputJson: JSON.stringify({ ok: false, error: "unknown_tool" }),
    };
  }

  const parsed = spec.schema.safeParse(rawArgs ?? {});
  if (!parsed.success) {
    return {
      ok: false,
      outputJson: JSON.stringify({
        ok: false,
        error: "invalid_arguments",
        issue: parsed.error.issues[0]?.message ?? "Invalid arguments",
      }),
    };
  }

  const callKey = canonicalCallKey(name, parsed.data);
  if (state.seenCalls.has(callKey)) {
    return {
      ok: true,
      duplicate: true,
      outputJson: JSON.stringify({
        ok: true,
        duplicate: true,
        note: "Already fetched in this turn; reuse the earlier result.",
      }),
    };
  }

  if (state.toolCallsUsed >= maxCalls) {
    return {
      ok: false,
      outputJson: JSON.stringify({ ok: false, error: "tool_budget_exhausted" }),
    };
  }

  state.seenCalls.add(callKey);
  state.toolCallsUsed += 1;
  if (!state.toolsUsed.includes(name)) state.toolsUsed.push(name);

  try {
    const result = await spec.execute(parsed.data, ctx, state);
    const outputJson = truncateJson(result);
    state.evidenceChunks.push(`[${name}] ${outputJson}`);
    return { ok: true, outputJson };
  } catch {
    return {
      ok: false,
      outputJson: JSON.stringify({ ok: false, error: "tool_execution_failed" }),
    };
  }
}

/**
 * Bounded first-look prefetch before Round 1 (counts toward tool budget and
 * seeds seenCalls so Round 1 never wastes a call repeating prefetch).
 */
export async function gatherInitialContext(
  message: string,
  ctx: AgentToolContext,
  state: AgentToolState,
  maxToolCalls = 8,
): Promise<string> {
  const blocks: string[] = [];
  let usedBytes = 0;

  // Always seed official PDF base URL for citation grounding.
  state.allowedUrls.add(ctx.bundle.source_url.split("#")[0]!.toLowerCase());

  // Prefetch 1: top policy matches if query length >= 2 (leaves >= 6 slots!).
  const sliced = safeSliceQuery(message);
  if (sliced && state.toolCallsUsed < maxToolCalls - 2) {
    const res = await executeRegisteredTool(
      "search_policy",
      { query: sliced },
      ctx,
      state,
      { isPrefetch: true, maxToolCalls },
    );
    const block = `Prefetched search_policy:\n${res.outputJson}`;
    const len = Buffer.byteLength(block, "utf8");
    if (usedBytes + len <= MAX_PREFETCH_BYTES) {
      blocks.push(block);
      usedBytes += len;
    }
  }

  // Prefetch 2: if STUDENT has selected an exam plan, fetch own plan summary right away.
  if (
    ctx.role === "STUDENT" &&
    ctx.selectedPlanId &&
    state.toolCallsUsed < maxToolCalls - 2
  ) {
    const res = await executeRegisteredTool(
      "get_my_plan_and_steps",
      {},
      ctx,
      state,
      { isPrefetch: true, maxToolCalls },
    );
    const block = `Prefetched get_my_plan_and_steps:\n${res.outputJson}`;
    const len = Buffer.byteLength(block, "utf8");
    if (usedBytes + len <= MAX_PREFETCH_BYTES) {
      blocks.push(block);
      usedBytes += len;
    }
  }

  return blocks.join("\n\n");
}
