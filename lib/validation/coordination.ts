import { z } from "zod";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import { SCRIBE_SLOTS } from "@/lib/supabase/types-contract";
import { uuidSchema } from "@/lib/validation/rpc";

export const setChecklistItemSchema = z.object({
  planId: uuidSchema,
  itemId: uuidSchema,
  done: z.boolean(),
});

export const setPhaseCompleteSchema = z.object({
  planId: uuidSchema,
  phaseId: uuidSchema,
  done: z.boolean(),
});

export const pageOffsetSchema = z.object({
  pageOffset: z.number().int().min(0).default(0),
});

export const getMessagesSchema = z.object({
  threadId: uuidSchema,
  pageOffset: z.number().int().min(0).default(0),
});

export const sendMessageSchema = z.object({
  threadId: uuidSchema,
  content: z.string().trim().min(1).max(2000),
  requestKey: uuidSchema,
});

export const setThreadBlockSchema = z.object({
  threadId: uuidSchema,
  blocked: z.boolean(),
});

export const reportSubmissionSchema = z.object({
  planId: uuidSchema,
  submittedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format.")
    .nullable(),
  office: z.string().trim().max(160).optional(),
  method: z.string().trim().max(80).optional(),
  referenceNo: z.string().trim().max(120).optional(),
});

export const MILESTONE_OUTCOMES = ["MET", "MISSED", "NOT_APPLICABLE"] as const;
export const reportMilestoneSchema = z.object({
  planId: uuidSchema,
  outcome: z.enum(MILESTONE_OUTCOMES).nullable(),
});

export const ACCOMMODATION_OUTCOMES = [
  "PENDING",
  "APPROVED",
  "PARTIAL",
  "REJECTED",
  "NOT_APPLICABLE",
] as const;
export const reportAccommodationSchema = z.object({
  planId: uuidSchema,
  outcome: z.enum(ACCOMMODATION_OUTCOMES).nullable(),
});

export const REPORT_REASONS = [
  "SPAM",
  "HARASSMENT",
  "CONTACT_SHARING",
  "SAFETY",
  "OTHER",
] as const;
export const reportMessageSchema = z.object({
  messageId: uuidSchema,
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(500).optional(),
});

export const REVIEW_REPORT_OUTCOMES = [
  "REVIEWING",
  "RESOLVED",
  "DISMISSED",
] as const;
export const reviewReportSchema = z.object({
  reportId: uuidSchema,
  outcome: z.enum(REVIEW_REPORT_OUTCOMES),
  restrictAccount: z.boolean().default(false),
});

export const searchPolicySchema = z.object({
  queryText: z.string().trim().min(2).max(120),
  localeCode: z.enum(["en", "bn"]),
});

export const checkAcademicLimitSchema = z.object({
  candidate: z.enum(CANDIDATE_LEVELS),
  qualification: z.enum(EDUCATION_LEVELS),
});

export const matchAvailabilitySummarySchema = z.object({
  planId: uuidSchema,
  requestedSlot: z.enum(SCRIBE_SLOTS),
});
