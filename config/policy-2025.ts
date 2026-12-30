/**
 * Central policy qualification ceiling registry derived from docs/BUSINESS_RULES.md §2
 * and docs/PRD.md §9. Do not duplicate these rules in UI components.
 *
 * NOTE: Primary-level "A teacher" is intentionally flagged for policy review
 * per docs/BUSINESS_RULES.md §12 and must not be approximated as a class number.
 */

export const EDUCATION_LEVELS = [
  "CLASS_5",
  "CLASS_6",
  "CLASS_7",
  "CLASS_8",
  "CLASS_9",
  "CLASS_10",
  "HSC",
  "HONOURS_1ST_YEAR",
  "HONOURS_2ND_YEAR",
  "HONOURS_3RD_YEAR",
  "BACHELORS_HONOURS",
  "MASTERS_AND_ABOVE",
  "TEACHER",
] as const;

export type EducationLevel = (typeof EDUCATION_LEVELS)[number];

export const CANDIDATE_LEVELS = [
  "PRIMARY",
  "CLASS_6",
  "CLASS_7",
  "CLASS_8",
  "CLASS_9",
  "SSC",
  "HSC",
  "HONOURS_1ST_YEAR",
  "HONOURS_2ND_YEAR",
  "HONOURS_3RD_YEAR",
  "HONOURS_4TH_YEAR",
  "MASTERS_AND_ABOVE",
] as const;

export type CandidateLevel = (typeof CANDIDATE_LEVELS)[number];

export type CeilingRule =
  | {
      kind: "NUMERIC_CEILING";
      maxEducationLevel: Exclude<EducationLevel, "TEACHER">;
      policyRef: string;
    }
  | {
      kind: "SPECIAL_CASE_NEEDS_REVIEW";
      description: string;
      policyRef: string;
    };

export const POLICY_2025_CEILINGS: Record<CandidateLevel, CeilingRule> = {
  PRIMARY: {
    kind: "SPECIAL_CASE_NEEDS_REVIEW",
    description:
      "A teacher (exact qualification mapping requires review against official schedule).",
    policyRef: "POLICY-002 / BUSINESS_RULES.md §12",
  },
  CLASS_6: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "CLASS_5",
    policyRef: "POLICY-002",
  },
  CLASS_7: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "CLASS_6",
    policyRef: "POLICY-002",
  },
  CLASS_8: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "CLASS_7",
    policyRef: "POLICY-002",
  },
  CLASS_9: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "CLASS_8",
    policyRef: "POLICY-002",
  },
  SSC: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "CLASS_8",
    policyRef: "POLICY-002",
  },
  HSC: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "CLASS_10",
    policyRef: "POLICY-002",
  },
  HONOURS_1ST_YEAR: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "HSC",
    policyRef: "POLICY-002",
  },
  HONOURS_2ND_YEAR: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "HONOURS_1ST_YEAR",
    policyRef: "POLICY-002",
  },
  HONOURS_3RD_YEAR: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "HONOURS_2ND_YEAR",
    policyRef: "POLICY-002",
  },
  HONOURS_4TH_YEAR: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "HONOURS_3RD_YEAR",
    policyRef: "POLICY-002",
  },
  MASTERS_AND_ABOVE: {
    kind: "NUMERIC_CEILING",
    maxEducationLevel: "BACHELORS_HONOURS",
    policyRef: "POLICY-002",
  },
};

export const POLICY_2025_EXTRA_TIME = {
  fractionOfDuration: 0.25, // 15 minutes per hour
  minimumMinutes: 10,
  sevenDayMilestoneDays: 7,
} as const;
