import { z } from "zod";
import type { Database } from "./database.types";

const id = z.uuid();
const text = z.string();
const time = z.iso.datetime({ offset: true });
const flag = z.boolean();
const count = z.number().int().nonnegative();
const empty = z.null().optional();
const report = z.object({ id, status: text, reason_code: text, created_at: time });
const source = z.object({ title: text, issue_date: z.iso.date(), source_url: z.url() });
const summary = z.object({
  candidate_level: text, schedule_complete: flag, submitted: flag,
  milestone: text.nullable(), urgent: flag,
  progress: z.object({ done: count, required: count, milestone_date: z.iso.date().nullable(), reported_ready: flag }),
  arrangements: z.array(z.object({
    slot: z.enum(["PRIMARY","BACKUP"]), confirmation: text, availability: text,
    student_reported_decision: text,
  })),
});

export const coordinationResults = {
  get_timeline: z.array(z.object({
    id, phase_key: text, status: text, completed_at: time.nullable(), position: count,
    items: z.array(z.object({
      id, item_key: text, label_snapshot: text, is_required: flag, is_applicable: flag,
      needs_review: flag, completed_at: time.nullable(),
    })),
  })),
  set_checklist_item: empty,
  set_phase_complete: empty,
  reveal_contact: text,
  get_my_conversations: z.array(z.object({
    thread: id, nomination: id, blocked: flag, blocked_by_me: flag, created_at: time,
    slot: z.enum(["PRIMARY", "BACKUP"]).optional(),
    candidate_level: text.optional(),
    district_code: text.optional(),
    confirmation_status: text.optional(),
    association_status: text.optional(),
    invitation_status: text.optional(),
    counterpart_name: text.nullable().optional(),
    last_message_at: time.nullable().optional(),
    last_message_preview: text.nullable().optional(),
    message_count: count.optional(),
  })),
  get_messages: z.array(z.object({ id, mine: flag, body: text, created_at: time })),
  send_message: id,
  set_thread_block: empty,
  report_submission: empty,
  report_milestone: empty,
  report_accommodation: empty,
  get_decision_history: z.array(z.object({
    old_status: text, new_status: text, reported_at: time, source: z.literal("STUDENT_REPORTED"), note: text.nullable(),
  })),
  report_message: id,
  get_my_reports: report.array(),
  get_reports: report.extend({ note: text.nullable(), reviewed_at: time.nullable() }).array(),
  review_report: empty,
  get_audit_log: z.array(z.object({
    id: count, actor: id.nullable(), action: text, entity: text, entity_id: id.nullable(), occurred_at: time,
  })),
  search_policy: source.extend({ section_ref: text, locale: z.enum(["bn","en"]), reviewed_text: text }).array(),
  get_official_link: z.object({ title: text, issue_date: z.iso.date(), url: z.url(), section: text }).nullable(),
  check_academic_limit: z.union([
    source.extend({ maximum: text.nullable(), result: z.enum(["UNKNOWN","WITHIN","EXCEEDS"]), section: text, demo_only: flag }),
    z.strictObject({ result: z.literal("UNKNOWN") }),
  ]),
  get_my_plan_summary: summary,
  get_my_next_steps: z.object({
    summary, pending: z.array(z.object({ phase: text, item: text, review: flag })),
  }),
  get_match_availability_summary: z.object({ matches: count, limit: count }),
} satisfies Partial<Record<keyof Database["public"]["Functions"], z.ZodType>>;

// PostgreSQL accepts explicit nulls for clearing manual reports. CLI output omits them.
type Functions = Database["public"]["Functions"];
export type CoordinationName = keyof typeof coordinationResults;
export type CoordinationArgs<K extends CoordinationName> =
  K extends "report_submission" ? { plan: string; submitted_on: string | null; office?: string; method?: string; reference_no?: string }
  : K extends "report_milestone" ? { plan: string; outcome: "MET" | "MISSED" | "NOT_APPLICABLE" | null }
  : K extends "report_accommodation" ? { plan: string; outcome: "PENDING" | "APPROVED" | "PARTIAL" | "REJECTED" | "NOT_APPLICABLE" | null }
  : Functions[K]["Args"];
export type CoordinationResult<K extends CoordinationName> = z.infer<(typeof coordinationResults)[K]>;
