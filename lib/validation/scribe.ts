import { z } from "zod";
import { EDUCATION_LEVELS } from "@/config/policy-2025";
import { VERIFICATION_STATUSES } from "@/lib/supabase/types-contract";
import { uuidSchema } from "@/lib/validation/rpc";

/**
 * Reject obvious phone numbers or URLs in public-facing labels.
 * (Best-effort pre-confirmation contact leak guard; see BUSINESS_RULES SECURITY-017.)
 */
const OBVIOUS_CONTACT_PATTERN =
  /(https?:\/\/|www\.|wa\.me|t\.me|\+?\d[\d\s\-()]{7,}\d)/i;

function isPublicSafeText(value: string): boolean {
  return !OBVIOUS_CONTACT_PATTERN.test(value);
}

export const districtCodeSchema = z
  .string()
  .trim()
  .min(2)
  .max(32)
  .regex(/^[A-Z0-9_-]+$/i, "Use a valid district code.");

const publicLabelSchema = z
  .string()
  .trim()
  .min(1)
  .max(48)
  .refine(isPublicSafeText, "Do not include phone numbers or links in public labels.");

const tagListSchema = z.array(publicLabelSchema).max(16).default([]);

export const upsertScribeProfileSchema = z.object({
  educationLevel: z.enum(EDUCATION_LEVELS),
  districtCode: districtCodeSchema,
  institutionName: z
    .string()
    .trim()
    .max(150)
    .refine(isPublicSafeText, "Do not include phone numbers or links in institution name.")
    .nullable()
    .optional()
    .transform((v) => v ?? ""),
  languages: tagListSchema,
  subjects: tagListSchema,
  skills: tagListSchema,
  backupWilling: z.boolean().default(false),
  aggregateOptIn: z.boolean().default(false),
  discoverable: z.boolean().default(false),
});

export type UpsertScribeProfileInput = z.infer<typeof upsertScribeProfileSchema>;

export const availabilityWindowSchema = z
  .object({
    districtCode: districtCodeSchema,
    startAt: z.iso.datetime({ offset: true }),
    endAt: z.iso.datetime({ offset: true }),
  })
  .refine((v) => Date.parse(v.endAt) > Date.parse(v.startAt), {
    message: "End time must be after start time.",
    path: ["endAt"],
  });

export type AvailabilityWindowInput = z.infer<typeof availabilityWindowSchema>;

export const updateAvailabilityWindowSchema = z
  .object({
    windowId: uuidSchema,
    districtCode: districtCodeSchema,
    startAt: z.iso.datetime({ offset: true }),
    endAt: z.iso.datetime({ offset: true }),
  })
  .refine((v) => Date.parse(v.endAt) > Date.parse(v.startAt), {
    message: "End time must be after start time.",
    path: ["endAt"],
  });

export const deleteAvailabilityWindowSchema = z.object({
  windowId: uuidSchema,
});

export interface ScribeProfileRecord {
  userId: string;
  educationLevel: (typeof EDUCATION_LEVELS)[number];
  districtCode: string;
  institutionName: string | null;
  languages: string[];
  subjects: string[];
  skills: string[];
  backupWilling: boolean;
  aggregateOptIn: boolean;
  discoverable: boolean;
  verificationStatus: (typeof VERIFICATION_STATUSES)[number];
  updatedAt: string;
}

export interface AvailabilityWindowRecord {
  id: string;
  districtCode: string;
  startAt: string;
  endAt: string;
}

export interface VerificationStatusRecord {
  status: (typeof VERIFICATION_STATUSES)[number];
  updatedAt: string;
}

export interface VerificationQueueItem {
  reviewId: string;
  displayName: string;
  educationLevel: (typeof EDUCATION_LEVELS)[number];
  institutionName: string | null;
  districtCode: string;
  submittedAt: string;
}
