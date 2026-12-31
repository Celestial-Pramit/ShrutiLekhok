import { z } from "zod";
import { CANDIDATE_LEVELS } from "@/config/policy-2025";
import {
  ASSOCIATION_STATUSES,
  AUTHORITY_STATUSES,
  AVAILABILITY_STATUSES,
  CONFIRMATION_STATUSES,
  INVITATION_STATUSES,
  SCRIBE_SLOTS,
} from "@/lib/supabase/types-contract";
import type { ExamSessionRecord } from "@/lib/validation/exam-plan";
import { uuidSchema } from "@/lib/validation/rpc";

export const listMyInvitationsSchema = z.object({
  pageOffset: z.number().int().min(0).default(0),
  includeHistory: z.boolean().default(false),
});

export const listPlanNominationsSchema = z.object({
  planId: uuidSchema,
  includeHistory: z.boolean().default(false),
});

export const getInvitationDetailsSchema = z.object({
  nominationId: uuidSchema,
});

export const expireInvitationsSchema = z.object({
  planId: uuidSchema,
});

export const replaceScribeSchema = z.object({
  nominationId: uuidSchema,
  newScribeId: uuidSchema,
  expiry: z.iso.datetime({ offset: true }).nullable().optional(),
});

/**
 * Scribe-safe invitation DTO.
 * Intentionally omits student identity, plan ID, custom exam name, and location.
 */
export interface ScribeInvitationItem {
  nominationId: string;
  invitationId: string;
  conversationId: string | null;
  slot: (typeof SCRIBE_SLOTS)[number];
  associationStatus: (typeof ASSOCIATION_STATUSES)[number];
  invitationStatus: (typeof INVITATION_STATUSES)[number];
  createdAt: string;
  expiresAt: string | null;
  respondedAt: string | null;
  confirmationStatus: (typeof CONFIRMATION_STATUSES)[number];
  availabilityStatus: (typeof AVAILABILITY_STATUSES)[number];
  authorityStatus: (typeof AUTHORITY_STATUSES)[number];
  authorityReportedAt: string | null;
  candidateLevel: (typeof CANDIDATE_LEVELS)[number];
  districtCode: string;
  sessionCount?: number;
  firstSessionStart?: string | null;
  lastSessionEnd?: string | null;
  totalExtraMinutes?: number;
}

/**
 * Student-facing nomination DTO includes plan ID, scribe user ID, and display name.
 * Never includes phone numbers — call revealConfirmedContact() explicitly on click.
 */
export interface StudentNominationItem extends ScribeInvitationItem {
  examPlanId: string;
  scribeUserId: string;
  scribeDisplayName: string;
}

export interface InvitationDetail extends ScribeInvitationItem {
  sessions: ExamSessionRecord[];
}
