/** JSON projections for deployed 007–011. Keep generated database.types.ts untouched. */
import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import {
  ASSOCIATION_STATUSES, AUTHORITY_STATUSES, AVAILABILITY_STATUSES,
  CONFIRMATION_STATUSES, INVITATION_STATUSES, SCRIBE_SLOTS, VERIFICATION_STATUSES,
} from "./types-contract";

const id = z.string().uuid();
const text = z.string();
const time = z.iso.datetime({ offset: true });
const status = z.enum(VERIFICATION_STATUSES);
const scribe = z.object({
  education_level: z.enum(EDUCATION_LEVELS), district_code: text,
  institution_name: text.nullable(), languages: text.array(), subjects: text.array(),
  skills: text.array(), backup_willing: z.boolean(), aggregate_opt_in: z.boolean(),
  discoverable: z.boolean(), verification_status: status, updated_at: time,
});
const session = z.object({
  id, start_at: time, end_at: time, planned_extra_minutes: z.number().int().nonnegative(),
});
const plan = z.object({
  id, exam_name: text, candidate_level: z.enum(CANDIDATE_LEVELS), district_code: text,
  schedule_complete: z.boolean(), created_at: time,
});
const invitation = z.object({
  association_id: id, invitation_id: id, conversation_id: id.nullable(),
  slot: z.enum(SCRIBE_SLOTS), association_status: z.enum(ASSOCIATION_STATUSES),
  invitation_status: z.enum(INVITATION_STATUSES), sent_at: time, expires_at: time.nullable(),
  responded_at: time.nullable(), confirmation_status: z.enum(CONFIRMATION_STATUSES),
  availability_status: z.enum(AVAILABILITY_STATUSES), authority_status: z.enum(AUTHORITY_STATUSES),
  authority_reported_at: time.nullable(), candidate_level: z.enum(CANDIDATE_LEVELS), district_code: text,
  session_count: z.number().int().nonnegative().optional(),
  first_session_start: time.nullable().optional(),
  last_session_end: time.nullable().optional(),
  total_extra_minutes: z.number().int().nonnegative().optional(),
});

export const rpcResults = {
  get_districts: z.object({ code: text, name_bn: text, name_en: text }).array(),
  get_my_contact: z.object({ phone: text, consent: z.boolean() }).nullable(),
  get_my_scribe_profile: scribe.nullable(),
  upsert_scribe_profile: scribe,
  submit_verification: id,
  get_my_verification_status: z.object({ status, updated_at: time }).nullable(),
  get_verification_queue: z.object({
    review_id: id, display_name: text, education_level: z.enum(EDUCATION_LEVELS),
    institution_name: text.nullable(), district_code: text, submitted_at: time,
  }).array(),
  get_my_availability: z.object({ id, district_code: text, start_at: time, end_at: time }).array(),
  add_availability: id,
  update_availability: id,
  remove_availability: id,
  create_exam_plan: id,
  update_exam_plan: id,
  archive_exam_plan: z.null().optional(),
  get_my_exam_plans: plan.array(),
  get_exam_plan: plan.extend({
    policy_version_id: id, exam_type: text, exam_authority: text, exam_board: text.nullable(),
    centre_name: text.nullable(), exam_location: text.nullable(), accommodation_requests: text.array().nullable(),
    reported_accommodation_outcome: text.nullable(), aggregate_opt_in: z.boolean(), archived_at: time.nullable(),
    submission_date: text.nullable(), submission_office: text.nullable(), submission_method: text.nullable(),
    submission_reference: text.nullable(), milestone_outcome: text.nullable(), sessions: session.array(),
  }).nullable(),
  upsert_exam_session: id,
  remove_exam_session: z.null().optional(),
  get_my_invitations: invitation.array(),
  get_plan_nominations: invitation.extend({ plan_id: id, scribe_user_id: id, display_name: text }).array(),
  get_invitation_details: invitation.extend({ sessions: session.array() }).nullable(),
  expire_invitations: z.number().int().nonnegative(),
  replace_scribe: id,
} as const;
