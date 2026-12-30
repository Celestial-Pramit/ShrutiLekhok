import { describe, expect, it } from "vitest";
import {
  IMPACT_TIERS,
  getImpactBadge,
  getNextImpactTier,
  resolveImpactBadgeLabel,
} from "@/lib/scribe/impact";

describe("scribe impact tiers (aligned with public.my_impact)", () => {
  it("matches exact DB tier thresholds and names", () => {
    expect(IMPACT_TIERS.map((t) => [t.minStudents, t.badgeEn])).toEqual([
      [1, "First Contribution"],
      [5, "Helping Hand"],
      [10, "Voice Champion"],
      [25, "Inclusion Advocate"],
      [50, "Community Hero"],
      [100, "Beacon of Hope"],
    ]);
  });

  it("derives badge correctly across boundaries", () => {
    expect(getImpactBadge(0)).toBeNull();
    expect(getImpactBadge(-2)).toBeNull();
    expect(getImpactBadge(1)?.badgeEn).toBe("First Contribution");
    expect(getImpactBadge(4)?.badgeEn).toBe("First Contribution");
    expect(getImpactBadge(5)?.badgeEn).toBe("Helping Hand");
    expect(getImpactBadge(10)?.badgeEn).toBe("Voice Champion");
    expect(getImpactBadge(25)?.badgeEn).toBe("Inclusion Advocate");
    expect(getImpactBadge(50)?.badgeEn).toBe("Community Hero");
    expect(getImpactBadge(100)?.badgeEn).toBe("Beacon of Hope");
  });

  it("returns the next milestone and localized server badge label", () => {
    expect(getNextImpactTier(0)?.minStudents).toBe(1);
    expect(getNextImpactTier(12)?.badgeEn).toBe("Inclusion Advocate");
    expect(getNextImpactTier(100)).toBeNull();
    expect(resolveImpactBadgeLabel(10, "Voice Champion", "bn")).toBe(
      "কণ্ঠস্বরের চ্যাম্পিয়ন",
    );
    expect(resolveImpactBadgeLabel(0, "", "en")).toBeNull();
  });
});
