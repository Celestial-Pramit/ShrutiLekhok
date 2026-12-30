import { describe, expect, it } from "vitest";
import { OFFICIAL_RESOURCES } from "@/config/official-resources";
import { POLICY_2025_CEILINGS } from "@/config/policy-2025";
import { TIMELINE_PHASES } from "@/config/timeline-phases";
import { isSupabaseConfigured } from "@/lib/env";

describe("Phase 1 foundation config", () => {
  it("points to the official policy PDF URL", () => {
    expect(OFFICIAL_RESOURCES.officialPdfUrl).toBe(
      "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
    );
  });

  it("keeps primary-level teacher rule explicitly flagged for review", () => {
    expect(POLICY_2025_CEILINGS.PRIMARY.kind).toBe("SPECIAL_CASE_NEEDS_REVIEW");
  });

  it("encodes key SSC and HSC maximum scribe education ceilings", () => {
    expect(POLICY_2025_CEILINGS.SSC).toMatchObject({
      kind: "NUMERIC_CEILING",
      maxEducationLevel: "CLASS_8",
    });
    expect(POLICY_2025_CEILINGS.HSC).toMatchObject({
      kind: "NUMERIC_CEILING",
      maxEducationLevel: "CLASS_10",
    });
  });

  it("defines 8 ordered timeline phases", () => {
    expect(TIMELINE_PHASES).toHaveLength(8);
    expect(TIMELINE_PHASES.map((p) => p.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ]);
  });

  it("reports Supabase unconfigured when env vars are absent", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    expect(isSupabaseConfigured()).toBe(false);

    if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevKey !== undefined) {
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey;
    }
  });
});
