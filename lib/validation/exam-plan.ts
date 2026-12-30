import { z } from "zod";
import { CANDIDATE_LEVELS } from "@/config/policy-2025";
import { districtCodeSchema } from "@/lib/validation/scribe";
import { uuidSchema } from "@/lib/validation/rpc";

export const createExamPlanSchema = z.object({
  candidateLevel: z.enum(CANDIDATE_LEVELS),
  examType: z.string().trim().min(1).max(80),
  examName: z.string().trim().min(1).max(160),
  examAuthority: z.string().trim().min(1).max(160),
  examBoard: z.string().trim().max(120).nullable().optional(),
  districtCode: districtCodeSchema,
  centreName: z.string().trim().max(160).nullable().optional(),
  examLocation: z.string().trim().max(240).nullable().optional(),
  accommodationRequests: z
    .array(z.string().trim().min(1).max(120))
    .max(16)
    .optional(),
  aggregateOptIn: z.boolean().optional(),
  scheduleComplete: z.boolean().optional(),
});

export type CreateExamPlanInput = z.infer<typeof createExamPlanSchema>;

/**
 * Updates accept only changed fields. Omit unset fields so opt-in flags are not overwritten.
 */
export const updateExamPlanSchema = z.object({
  planId: uuidSchema,
  candidateLevel: z.enum(CANDIDATE_LEVELS).optional(),
  examType: z.string().trim().min(1).max(80).optional(),
  examName: z.string().trim().min(1).max(160).optional(),
  examAuthority: z.string().trim().min(1).max(160).optional(),
  examBoard: z.string().trim().max(120).nullable().optional(),
  districtCode: districtCodeSchema.optional(),
  centreName: z.string().trim().max(160).nullable().optional(),
  examLocation: z.string().trim().max(240).nullable().optional(),
  accommodationRequests: z
    .array(z.string().trim().min(1).max(120))
    .max(16)
    .optional(),
  aggregateOptIn: z.boolean().optional(),
  scheduleComplete: z.boolean().optional(),
});

export type UpdateExamPlanInput = z.infer<typeof updateExamPlanSchema>;

export const examSessionSchema = z
  .object({
    planId: uuidSchema,
    sessionId: uuidSchema.optional(),
    startAt: z.iso.datetime({ offset: true }),
    endAt: z.iso.datetime({ offset: true }),
    plannedExtraMinutes: z.number().int().min(0).max(240).default(0),
  })
  .refine((v) => Date.parse(v.endAt) > Date.parse(v.startAt), {
    message: "Session end time must be after start time.",
    path: ["endAt"],
  });

export type ExamSessionInput = z.infer<typeof examSessionSchema>;

export const removeExamSessionSchema = z.object({
  planId: uuidSchema,
  sessionId: uuidSchema,
});

export interface ExamSessionRecord {
  id: string;
  examPlanId: string;
  startAt: string;
  endAt: string;
  plannedExtraMinutes: number;
}

export interface ExamPlanSummary {
  id: string;
  examName: string;
  candidateLevel: (typeof CANDIDATE_LEVELS)[number];
  districtCode: string;
  scheduleComplete: boolean;
  createdAt: string;
}

export interface ExamPlanDetail extends ExamPlanSummary {
  studentUserId: string;
  policyVersionId: string;
  examType: string;
  examAuthority: string;
  examBoard: string | null;
  centreName: string | null;
  examLocation: string | null;
  accommodationRequests: string[] | null;
  reportedAccommodationOutcome: string | null;
  aggregateOptIn: boolean;
  archivedAt: string | null;
  submissionDate: string | null;
  submissionOffice: string | null;
  submissionMethod: string | null;
  submissionReference: string | null;
  milestoneOutcome: string | null;
  sessions: ExamSessionRecord[];
}
