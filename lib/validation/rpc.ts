import { z } from "zod";
import { SCRIBE_SLOTS } from "@/lib/supabase/types-contract";

/**
 * Matches private.private_contacts SQL check:
 * normalized_phone ~ '^[+]8801[3-9][0-9]{8}$'
 */
export const BD_PHONE_REGEX = /^\+8801[3-9]\d{8}$/;

export function normalizeBdPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-()]/g, "");
  if (BD_PHONE_REGEX.test(cleaned)) return cleaned;
  if (/^8801[3-9]\d{8}$/.test(cleaned)) return `+${cleaned}`;
  if (/^01[3-9]\d{8}$/.test(cleaned)) return `+88${cleaned}`;
  return null;
}

export function isSyntheticDemoPhone(normalizedPhone: string): boolean {
  // Block reserved synthetic demo patterns (e.g. +8801700000001..99 or all-zero tail)
  // from launching real WhatsApp conversations during testing/judging.
  return /^\+8801[3-9]00000\d{3}$/.test(normalizedPhone);
}

export function buildWhatsAppUrl(normalizedPhone: string): string | null {
  if (!BD_PHONE_REGEX.test(normalizedPhone)) return null;
  if (isSyntheticDemoPhone(normalizedPhone)) return null;
  const digits = normalizedPhone.slice(1);
  return `https://wa.me/${digits}`;
}

export const uuidSchema = z.string().uuid();

export const bdPhoneSchema = z
  .string()
  .trim()
  .transform((value, ctx) => {
    const normalized = normalizeBdPhone(value);
    if (!normalized) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX or +88017XXXXXXXX).",
      });
      return z.NEVER;
    }
    return normalized;
  });

export const setContactSchema = z.object({
  phone: bdPhoneSchema,
  allowReveal: z.boolean(),
});

export const findScribesSchema = z.object({
  planId: uuidSchema,
  requestedSlot: z.enum(SCRIBE_SLOTS),
});

export const inviteScribeSchema = z.object({
  planId: uuidSchema,
  scribeId: uuidSchema,
  requestedSlot: z.enum(SCRIBE_SLOTS),
  expiry: z.string().datetime({ offset: true }).nullable().optional(),
});

export const NOMINATION_OPS = [
  "ACCEPT",
  "DECLINE",
  "RECHECK",
  "CONFIRM",
  "CANCEL",
] as const;
export type NominationOp = (typeof NOMINATION_OPS)[number];

export const nominationActionSchema = z.object({
  nominationId: uuidSchema,
  op: z.enum(NOMINATION_OPS),
});

export const revealContactSchema = z.object({
  nominationId: uuidSchema,
});

export const REPORTED_DECISIONS = ["PENDING", "APPROVED", "REJECTED"] as const;
export type ReportedDecision = (typeof REPORTED_DECISIONS)[number];

export const reportDecisionSchema = z.object({
  nominationId: uuidSchema,
  decision: z.enum(REPORTED_DECISIONS),
  reason: z.string().trim().max(500).nullable().optional(),
});

export const planProgressSchema = z.object({
  planId: uuidSchema,
});

export const reportHelpSchema = z.object({
  planId: uuidSchema,
  nominationId: uuidSchema.nullable(),
});

export const REVIEW_OUTCOMES = [
  "VERIFIED",
  "REJECTED",
  "NEEDS_MORE_INFO",
] as const;
export type ReviewOutcome = (typeof REVIEW_OUTCOMES)[number];

export const reviewScribeSchema = z.object({
  reviewId: uuidSchema,
  outcome: z.enum(REVIEW_OUTCOMES),
});
