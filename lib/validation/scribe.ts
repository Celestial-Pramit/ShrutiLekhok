import { z } from "zod";
import { EDUCATION_LEVELS } from "@/config/policy-2025";
import { VERIFICATION_STATUSES } from "@/lib/supabase/types-contract";
import { uuidSchema } from "@/lib/validation/rpc";

export const districtCodeSchema = z
  .string()
  .trim()
  .min(2)
  .max(32)
  .regex(/^[A-Z0-9_-]+$/i, "Use a valid district code.");

const tagListSchema = z
  .array(z.string().trim().min(1).max(60))
  .max(20)
  .default([]);

export const upsertScribeProfileSchema = z.object({
  educationLevel: z.enum(EDUCATION_LEVELS),
  districtCode: districtCodeSchema,
  institutionName: z.string().trim().max(160).nullable().optional(),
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
    startAt: z.string().datetime({ offset: true }),
    endAt: z.string().datetime({ offset: true }),
  })
  .refine((v) => Date.parse(v.endAt) > Date.parse(v.startAt), {
    message: "End time must be after start time.",
    path: ["endAt"],
  });

export type AvailabilityWindowInput = z.infer<typeof availabilityWindowSchema>;

export const deleteAvailabilityWindowSchema = z.object({
  windowId: uuidSchema,
});

export const VERIFICATION_TYPES = ["IDENTITY", "EDUCATION", "PROFILE"] as const;
export type VerificationType = (typeof VERIFICATION_TYPES)[number];

export const submitVerificationSchema = z.object({
  verificationType: z.enum(VERIFICATION_TYPES),
  note: z.string().trim().max(500).nullable().optional(),
});

export type SubmitVerificationInput = z.infer<typeof submitVerificationSchema>;

/**
 * UI-safe contracts for Phase 2 scribe profile, availability, and verification views.
 * Never includes private phone numbers, NID, or medical details.
 */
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

export interface VerificationRecord {
  id: string;
  scribeUserId: string;
  scribeDisplayName?: string;
  verificationType: VerificationType;
  status: (typeof VERIFICATION_STATUSES)[number];
  submittedAt: string;
  reviewedAt: string | null;
  reviewNote: string | null;
}
