/**
 * Exact badge thresholds matching public.my_impact() in
 * supabase/migrations/20261230190400_reporting.sql (lines 49-51).
 */

export interface ImpactTier {
  minStudents: number;
  badgeEn: string;
  badgeBn: string;
}

export const IMPACT_TIERS: readonly ImpactTier[] = [
  { minStudents: 1, badgeEn: "First Contribution", badgeBn: "প্রথম অবদান" },
  { minStudents: 5, badgeEn: "Helping Hand", badgeBn: "সহায়তার হাত" },
  { minStudents: 10, badgeEn: "Voice Champion", badgeBn: "কণ্ঠস্বরের চ্যাম্পিয়ন" },
  { minStudents: 25, badgeEn: "Inclusion Advocate", badgeBn: "অন্তর্ভুক্তির দূত" },
  { minStudents: 50, badgeEn: "Community Hero", badgeBn: "সম্প্রদায়ের নায়ক" },
  { minStudents: 100, badgeEn: "Beacon of Hope", badgeBn: "আশার আলোকবর্তিকা" },
] as const;

export function getImpactBadge(studentsHelped: number): ImpactTier | null {
  const safeCount = Number.isFinite(studentsHelped)
    ? Math.max(0, Math.floor(studentsHelped))
    : 0;
  let current: ImpactTier | null = null;
  for (const tier of IMPACT_TIERS) {
    if (safeCount >= tier.minStudents) current = tier;
  }
  return current;
}

export function getNextImpactTier(studentsHelped: number): ImpactTier | null {
  const safeCount = Number.isFinite(studentsHelped)
    ? Math.max(0, Math.floor(studentsHelped))
    : 0;
  return IMPACT_TIERS.find((tier) => safeCount < tier.minStudents) ?? null;
}

export function resolveImpactBadgeLabel(
  studentsHelped: number,
  serverBadge: string | null | undefined,
  locale: "en" | "bn",
): string | null {
  const trimmed = serverBadge?.trim();
  if (trimmed) {
    const matched = IMPACT_TIERS.find((t) => t.badgeEn === trimmed);
    if (matched) return locale === "bn" ? matched.badgeBn : matched.badgeEn;
    return trimmed;
  }
  const derived = getImpactBadge(studentsHelped);
  if (!derived) return null;
  return locale === "bn" ? derived.badgeBn : derived.badgeEn;
}
