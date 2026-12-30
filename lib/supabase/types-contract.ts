/**
 * Shared domain enum contracts matching docs/STATE_MACHINES.md.
 *
 * Your teammate's database migrations should match these values exactly.
 * Once migrations are pushed, generate live DB types into `lib/supabase/database.types.ts`
 * via `supabase gen types typescript`.
 */

export const USER_ROLES = ["STUDENT", "SCRIBE", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const VERIFICATION_STATUSES = [
  "NOT_SUBMITTED",
  "PENDING",
  "VERIFIED",
  "REJECTED",
  "NEEDS_MORE_INFO",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const SCRIBE_SLOTS = ["PRIMARY", "BACKUP"] as const;
export type ScribeSlot = (typeof SCRIBE_SLOTS)[number];

export const INVITATION_STATUSES = [
  "INVITED",
  "ACCEPTED",
  "DECLINED",
  "WITHDRAWN",
  "EXPIRED",
] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export const CONFIRMATION_STATUSES = [
  "NOT_CONFIRMED",
  "CONFIRMED",
  "CANCELLED",
] as const;
export type ConfirmationStatus = (typeof CONFIRMATION_STATUSES)[number];

export const AUTHORITY_STATUSES = [
  "UNKNOWN",
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;
export type AuthorityStatus = (typeof AUTHORITY_STATUSES)[number];

export const AUTHORITY_SOURCES = [
  "STUDENT_REPORTED",
  "ADMIN_EVIDENCE_REVIEWED",
] as const;
export type AuthoritySource = (typeof AUTHORITY_SOURCES)[number];

export const AVAILABILITY_STATUSES = [
  "UNKNOWN",
  "AVAILABLE",
  "RECHECK_REQUIRED",
  "UNAVAILABLE",
] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

export const ASSOCIATION_STATUSES = [
  "CURRENT",
  "REPLACED",
  "REMOVED",
] as const;
export type AssociationStatus = (typeof ASSOCIATION_STATUSES)[number];

export const TIMELINE_PHASE_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "NEEDS_REVIEW",
  "BLOCKED",
] as const;
export type TimelinePhaseStatus = (typeof TIMELINE_PHASE_STATUSES)[number];

export interface ActionError {
  code: string;
  message: string;
}

export type ActionResult<T> =
  | { ok: true; data: T; error?: never }
  | { ok: false; data?: never; error: ActionError };
