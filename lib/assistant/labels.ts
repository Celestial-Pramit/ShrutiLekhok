import type { CandidateLevel, EducationLevel } from "@/config/policy-2025";

const CANDIDATE_LABELS: Record<CandidateLevel, { en: string; bn: string }> = {
  PRIMARY: { en: "Primary level", bn: "প্রাথমিক স্তর" },
  CLASS_6: { en: "Class 6", bn: "ষষ্ঠ শ্রেণি" },
  CLASS_7: { en: "Class 7", bn: "সপ্তম শ্রেণি" },
  CLASS_8: { en: "Class 8", bn: "অষ্টম শ্রেণি" },
  CLASS_9: { en: "Class 9", bn: "নবম শ্রেণি" },
  SSC: { en: "SSC", bn: "এসএসসি" },
  HSC: { en: "HSC", bn: "এইচএসসি" },
  HONOURS_1ST_YEAR: { en: "Honours 1st year", bn: "অনার্স ১ম বর্ষ" },
  HONOURS_2ND_YEAR: { en: "Honours 2nd year", bn: "অনার্স ২য় বর্ষ" },
  HONOURS_3RD_YEAR: { en: "Honours 3rd year", bn: "অনার্স ৩য় বর্ষ" },
  HONOURS_4TH_YEAR: { en: "Honours 4th year", bn: "অনার্স ৪র্থ বর্ষ" },
  MASTERS_AND_ABOVE: { en: "Master's and above", bn: "মাস্টার্স ও তদূর্ধ্ব" },
};

const EDUCATION_LABELS: Record<EducationLevel, { en: string; bn: string }> = {
  CLASS_5: { en: "Class 5", bn: "পঞ্চম শ্রেণি" },
  CLASS_6: { en: "Class 6", bn: "ষষ্ঠ শ্রেণি" },
  CLASS_7: { en: "Class 7", bn: "সপ্তম শ্রেণি" },
  CLASS_8: { en: "Class 8", bn: "অষ্টম শ্রেণি" },
  CLASS_9: { en: "Class 9", bn: "নবম শ্রেণি" },
  CLASS_10: { en: "Class 10", bn: "দশম শ্রেণি" },
  HSC: { en: "HSC", bn: "এইচএসসি" },
  HONOURS_1ST_YEAR: { en: "Honours 1st year", bn: "অনার্স ১ম বর্ষ" },
  HONOURS_2ND_YEAR: { en: "Honours 2nd year", bn: "অনার্স ২য় বর্ষ" },
  HONOURS_3RD_YEAR: { en: "Honours 3rd year", bn: "অনার্স ৩য় বর্ষ" },
  BACHELORS_HONOURS: { en: "Bachelor's / Honours", bn: "স্নাতক / অনার্স" },
  MASTERS_AND_ABOVE: { en: "Master's and above", bn: "মাস্টার্স ও তদূর্ধ্ব" },
  TEACHER: { en: "Teacher (authority review required)", bn: "শিক্ষক (কর্তৃপক্ষের যাচাই প্রয়োজন)" },
};

export function formatCandidateLevel(level: string, locale: "en" | "bn"): string {
  const entry = CANDIDATE_LABELS[level as CandidateLevel];
  return entry ? entry[locale] : level;
}

export function formatEducationLevel(level: string, locale: "en" | "bn"): string {
  const entry = EDUCATION_LABELS[level as EducationLevel];
  return entry ? entry[locale] : level;
}

export { CANDIDATE_LABELS, EDUCATION_LABELS };
