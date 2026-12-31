/**
 * Privacy-safe classification, map mode coloring, and aggregate KPI helpers
 * for ShrutiLekhok's 64-district Bangladesh heatmap.
 *
 * Strictly respects public.district_bands() suppression rules:
 * - Never infers exact counts for suppressed districts.
 * - Never treats zero demand as 100% coverage.
 * - Uses band-safe representative ordering when only aggregate bands exist.
 */

export type MapMode = "SHORTAGE" | "DEMAND" | "AVAILABILITY";

export type ShortageTier =
  | "CRITICAL"
  | "HIGH"
  | "MODERATE"
  | "BALANCED"
  | "SURPLUS"
  | "NO_DEMAND"
  | "SUPPRESSED";

export interface DistrictBandRow {
  district_code: string;
  window_start: string;
  window_end: string;
  calculated_at: string;
  source_mode: string;
  demand_band: string | null;
  supply_band: string | null;
  gap_band: string | null;
  suppressed: boolean;
}

export interface ClassificationVisual {
  tier: ShortageTier;
  labelEn: string;
  labelBn: string;
  descriptionEn: string;
  fill: string;
  stroke: string;
  badgeClass: string;
}

export const BAND_ORDER: Record<string, number> = {
  "0": 0,
  "5-9": 1,
  "10-19": 2,
  "20+": 3,
};

/**
 * Representative midpoint used ONLY for non-reconstructive visualization
 * (e.g., Recharts band comparison bars and approximate ratio bucket from bands).
 * Never displayed as an exact real-user count.
 */
export function bandDisplayValue(band: string | null): number {
  switch (band) {
    case "0":
      return 0;
    case "5-9":
      return 7;
    case "10-19":
      return 14.5;
    case "20+":
      return 24;
    default:
      return 0;
  }
}

export function classifySupplyDemandRatio(
  availableScribes: number | null,
  studentsSeeking: number | null,
  suppressed: boolean,
): { ratio: number | null; tier: ShortageTier } {
  if (suppressed || availableScribes === null || studentsSeeking === null) {
    return { ratio: null, tier: "SUPPRESSED" };
  }
  if (studentsSeeking <= 0) {
    return { ratio: null, tier: "NO_DEMAND" };
  }
  const ratio = Math.round((availableScribes / studentsSeeking) * 100);
  if (ratio < 40) return { ratio, tier: "CRITICAL" };
  if (ratio < 70) return { ratio, tier: "HIGH" };
  if (ratio < 100) return { ratio, tier: "MODERATE" };
  if (ratio < 120) return { ratio, tier: "BALANCED" };
  return { ratio, tier: "SURPLUS" };
}

export function classifyDistrictBand(row: DistrictBandRow): {
  ratio: number | null;
  tier: ShortageTier;
} {
  if (row.suppressed || row.demand_band === null || row.supply_band === null) {
    return { ratio: null, tier: "SUPPRESSED" };
  }
  if (row.demand_band === "0") {
    return { ratio: null, tier: "NO_DEMAND" };
  }
  const approxDemand = bandDisplayValue(row.demand_band);
  const approxSupply = bandDisplayValue(row.supply_band);
  return classifySupplyDemandRatio(approxSupply, approxDemand, false);
}

export const SHORTAGE_LEGEND: readonly ClassificationVisual[] = [
  {
    tier: "CRITICAL",
    labelEn: "Critical shortage",
    labelBn: "তীব্র ঘাটতি",
    descriptionEn: "Below 40% supply-to-demand ratio",
    fill: "#dc2626",
    stroke: "#991b1b",
    badgeClass: "border-red-300 bg-red-100 text-red-950",
  },
  {
    tier: "HIGH",
    labelEn: "High shortage",
    labelBn: "উচ্চ ঘাটতি",
    descriptionEn: "40% to below 70% ratio",
    fill: "#ea580c",
    stroke: "#9a3412",
    badgeClass: "border-orange-300 bg-orange-100 text-orange-950",
  },
  {
    tier: "MODERATE",
    labelEn: "Moderate shortage",
    labelBn: "মাঝারি ঘাটতি",
    descriptionEn: "70% to below 100% ratio",
    fill: "#eab308",
    stroke: "#854d0e",
    badgeClass: "border-yellow-300 bg-yellow-100 text-yellow-950",
  },
  {
    tier: "BALANCED",
    labelEn: "Balanced",
    labelBn: "সুষম",
    descriptionEn: "100% to below 120% ratio",
    fill: "#22c55e",
    stroke: "#166534",
    badgeClass: "border-green-300 bg-green-100 text-green-950",
  },
  {
    tier: "SURPLUS",
    labelEn: "Potential surplus",
    labelBn: "সম্ভাব্য উদ্বৃত্ত",
    descriptionEn: "120% and above ratio",
    fill: "#15803d",
    stroke: "#14532d",
    badgeClass: "border-emerald-400 bg-emerald-100 text-emerald-950",
  },
  {
    tier: "NO_DEMAND",
    labelEn: "No active demand",
    labelBn: "কোনো সক্রিয় চাহিদা নেই",
    descriptionEn: "Demand band is 0 (not 100% coverage)",
    fill: "#bae6fd",
    stroke: "#0369a1",
    badgeClass: "border-sky-300 bg-sky-100 text-sky-950",
  },
  {
    tier: "SUPPRESSED",
    labelEn: "Suppressed / insufficient",
    labelBn: "গোপনীয়তার জন্য লুকানো",
    descriptionEn: "1–4 contributors or missing data (never zero)",
    fill: "#cbd5e1",
    stroke: "#64748b",
    badgeClass: "border-slate-300 bg-slate-100 text-slate-800",
  },
] as const;

export const SHORTAGE_META_BY_TIER = new Map<ShortageTier, ClassificationVisual>(
  SHORTAGE_LEGEND.map((item) => [item.tier, item]),
);

export interface LegendItem {
  key: string;
  labelEn: string;
  labelBn: string;
  descriptionEn: string;
  fill: string;
  stroke: string;
}

export const DEMAND_LEGEND: readonly LegendItem[] = [
  { key: "20+", labelEn: "20+ plans", labelBn: "২০+ পরিকল্পনা", descriptionEn: "Highest demand band", fill: "#1d4ed8", stroke: "#1e3a8a" },
  { key: "10-19", labelEn: "10–19 plans", labelBn: "১০–১৯ পরিকল্পনা", descriptionEn: "Elevated demand", fill: "#3b82f6", stroke: "#1d4ed8" },
  { key: "5-9", labelEn: "5–9 plans", labelBn: "৫–৯ পরিকল্পনা", descriptionEn: "Moderate demand", fill: "#93c5fd", stroke: "#2563eb" },
  { key: "0", labelEn: "0 active", labelBn: "০ সক্রিয়", descriptionEn: "No opted-in demand", fill: "#e0f2fe", stroke: "#7dd3fc" },
  { key: "SUPPRESSED", labelEn: "Suppressed", labelBn: "লুকানো", descriptionEn: "Hidden for privacy", fill: "#cbd5e1", stroke: "#64748b" },
] as const;

export const AVAILABILITY_LEGEND: readonly LegendItem[] = [
  { key: "20+", labelEn: "20+ scribes", labelBn: "২০+ শ্রুতিলেখক", descriptionEn: "Highest availability band", fill: "#15803d", stroke: "#14532d" },
  { key: "10-19", labelEn: "10–19 scribes", labelBn: "১০–১৯ শ্রুতিলেখক", descriptionEn: "Strong availability", fill: "#22c55e", stroke: "#166534" },
  { key: "5-9", labelEn: "5–9 scribes", labelBn: "৫–৯ শ্রুতিলেখক", descriptionEn: "Moderate availability", fill: "#86efac", stroke: "#16a34a" },
  { key: "0", labelEn: "0 available", labelBn: "০ উপলব্ধ", descriptionEn: "No opted-in supply", fill: "#fee2e2", stroke: "#dc2626" },
  { key: "SUPPRESSED", labelEn: "Suppressed", labelBn: "লুকানো", descriptionEn: "Hidden for privacy", fill: "#cbd5e1", stroke: "#64748b" },
] as const;

export function getMapStyleForMode(
  row: DistrictBandRow | undefined,
  mode: MapMode,
): { fill: string; stroke: string; statusEn: string; statusBn: string } {
  if (!row || row.suppressed) {
    return {
      fill: "#cbd5e1",
      stroke: "#64748b",
      statusEn: "Suppressed / insufficient",
      statusBn: "গোপনীয়তার জন্য লুকানো",
    };
  }
  if (mode === "SHORTAGE") {
    const { tier } = classifyDistrictBand(row);
    const meta = SHORTAGE_META_BY_TIER.get(tier) ?? SHORTAGE_LEGEND[6]!;
    return {
      fill: meta.fill,
      stroke: meta.stroke,
      statusEn: meta.labelEn,
      statusBn: meta.labelBn,
    };
  }
  if (mode === "DEMAND") {
    const key = row.demand_band ?? "SUPPRESSED";
    const found = DEMAND_LEGEND.find((i) => i.key === key) ?? DEMAND_LEGEND[4]!;
    return {
      fill: found.fill,
      stroke: found.stroke,
      statusEn: found.labelEn,
      statusBn: found.labelBn,
    };
  }
  const key = row.supply_band ?? "SUPPRESSED";
  const found =
    AVAILABILITY_LEGEND.find((i) => i.key === key) ?? AVAILABILITY_LEGEND[4]!;
  return {
    fill: found.fill,
    stroke: found.stroke,
    statusEn: found.labelEn,
    statusBn: found.labelBn,
  };
}

export interface NationwideSummary {
  totalDistricts: number;
  publishedDistricts: number;
  suppressedDistricts: number;
  shortageDistricts: number;
  balancedOrSurplusDistricts: number;
  noDemandDistricts: number;
  demandHigherDistricts: number;
}

export function computeNationwideSummary(
  rows: readonly DistrictBandRow[],
): NationwideSummary {
  let publishedDistricts = 0;
  let suppressedDistricts = 0;
  let shortageDistricts = 0;
  let balancedOrSurplusDistricts = 0;
  let noDemandDistricts = 0;
  let demandHigherDistricts = 0;

  for (const row of rows) {
    if (row.suppressed) {
      suppressedDistricts += 1;
      continue;
    }
    publishedDistricts += 1;
    if (row.gap_band === "DEMAND_HIGHER") demandHigherDistricts += 1;
    const { tier } = classifyDistrictBand(row);
    if (tier === "CRITICAL" || tier === "HIGH" || tier === "MODERATE") {
      shortageDistricts += 1;
    } else if (tier === "BALANCED" || tier === "SURPLUS") {
      balancedOrSurplusDistricts += 1;
    } else if (tier === "NO_DEMAND") {
      noDemandDistricts += 1;
    }
  }

  return {
    totalDistricts: rows.length,
    publishedDistricts,
    suppressedDistricts,
    shortageDistricts,
    balancedOrSurplusDistricts,
    noDemandDistricts,
    demandHigherDistricts,
  };
}

/**
 * Maps database gap_band enum strings (e.g. DEMAND_HIGHER) into plain
 * user-facing labels for English and Bangla UIs.
 */
export function formatGapBand(
  gapBand: string | null | undefined,
  locale: "en" | "bn",
): string {
  if (!gapBand) {
    return locale === "bn" ? "তথ্য অনুপলব্ধ" : "Unavailable";
  }
  switch (gapBand.toUpperCase()) {
    case "DEMAND_HIGHER":
      return locale === "bn" ? "চাহিদা সরবরাহের চেয়ে বেশি" : "Demand exceeds supply";
    case "SUPPLY_HIGHER":
      return locale === "bn" ? "সরবরাহ চাহিদার চেয়ে বেশি" : "Supply exceeds demand";
    case "BALANCED":
    case "ROUGHLY_EQUAL":
      return locale === "bn" ? "প্রায় সমান" : "Approximately balanced";
    case "NO_DEMAND":
      return locale === "bn" ? "কোনো সক্রিয় চাহিদা নেই" : "No active demand";
    case "SUPPRESSED":
      return locale === "bn" ? "গোপনীয়তার জন্য লুকানো" : "Suppressed";
    default:
      return gapBand
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/^\w/, (c) => c.toUpperCase());
  }
}
