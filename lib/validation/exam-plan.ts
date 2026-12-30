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
    .max(10)
    .optional(),
  aggregateOptIn: z.boolean().default(false),
});

export type CreateExamPlanInput = z.infer<typeof createExamPlanSchema>;

export const updateExamPlanSchema = createExamPlanSchema.partial().extend({
  planId: uuidSchema,
  scheduleComplete: z.boolean().optional(),
  submissionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format.")
    .nullable()
    .optional(),
  submissionOffice: z.string().trim().max(160).nullable().optional(),
  submissionMethod: z.string().trim().max(80).nullable().optional(),
  submissionReference: z.string().trim().max(120).nullable().optional(),
  milestoneOutcome: z
    .enum(["MET", "MISSED", "NOT_APPLICABLE"])
    .nullable()
    .optional(),
});

export type UpdateExamPlanInput = z.infer<typeof updateExamPlanSchema>;

export const examSessionSchema = z
  .object({
    planId: uuidSchema,
    sessionId: uuidSchema.optional(),
    startAt: z.string().datetime({ offset: true }),
    endAt: z.string().datetime({ offset: true }),
    plannedExtraMinutes: z.number().int().min(0).max(240).default(0),
  })
  .refine((v) => Date.parse(v.endAt) > Date.parse(v.startAt), {
    message: "Session end time must be after start time.",
    path: ["endAt"],
  });

export type ExamSessionInput = z.infer<typeof examSessionSchema>;

export interface ExamSessionRecord {
  id: string;
  examPlanId: string;
  startAt: string;
  endAt: string;
  plannedExtraMinutes: number;
}

export interface ExamPlanRecord {
  id: string;
  studentUserId: string;
  candidateLevel: (typeof CANDIDATE_LEVELS)[number];
  policyVersionId: string;
  examType: string;
  examName: string;
  examAuthority: string;
  examBoard: string | null;
  districtCode: string;
  centreName: string | null;
  examLocation: string | null;
  accommodationRequests: string[] | null;
  reportedAccommodationOutcome: string | null;
  aggregateOptIn: boolean;
  scheduleComplete: boolean;
  submissionDate: string | null;
  submissionOffice: string | null;
  submissionMethod: string | null;
  submissionReference: string | null;
  milestoneOutcome: "MET" | "MISSED" | "NOT_APPLICABLE" | null;
  archivedAt: string | null;
  createdAt: string;
}
