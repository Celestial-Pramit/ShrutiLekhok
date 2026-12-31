import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  classifyDistrictBand,
  classifySupplyDemandRatio,
  computeNationwideSummary,
  getMapStyleForMode,
  type DistrictBandRow,
} from "@/lib/heatmap/classification";
import {
  BANGLADESH_DISTRICTS,
  normalizeDistrictCode,
} from "@/lib/heatmap/districts";

function makeRow(overrides: Partial<DistrictBandRow>): DistrictBandRow {
  return {
    district_code: "DHAKA",
    window_start: "2026-12-31",
    window_end: "2027-01-14",
    calculated_at: "2026-12-31T00:00:00Z",
    source_mode: "SYNTHETIC",
    demand_band: "20+",
    supply_band: "10-19",
    gap_band: "DEMAND_HIGHER",
    suppressed: false,
    ...overrides,
  };
}

describe("Bangladesh ADM2 GeoJSON & district normalization", () => {
  it("contains exactly 64 unique districts and maps 64/64 to DB district codes", () => {
    const filePath = path.join(
      process.cwd(),
      "public/maps/bangladesh-adm2.geojson",
    );
    const raw = fs.readFileSync(filePath, "utf8");
    const geo = JSON.parse(raw) as {
      features: { properties: { shapeName: string } }[];
    };

    expect(BANGLADESH_DISTRICTS).toHaveLength(64);
    expect(geo.features).toHaveLength(64);

    const mapped = new Set<string>();
    const unmapped: string[] = [];

    for (const feature of geo.features) {
      const code = normalizeDistrictCode(feature.properties.shapeName);
      if (!code) unmapped.push(feature.properties.shapeName);
      else mapped.add(code);
    }

    expect(unmapped).toEqual([]);
    expect(mapped.size).toBe(64);
  });

  it("handles alternative district spellings cleanly", () => {
    expect(normalizeDistrictCode("Bogra")).toBe("BOGURA");
    expect(normalizeDistrictCode("Chittagong")).toBe("CHATTOGRAM");
    expect(normalizeDistrictCode("Comilla")).toBe("CUMILLA");
    expect(normalizeDistrictCode("Jessore")).toBe("JASHORE");
    expect(normalizeDistrictCode("Brahamanbaria")).toBe("BRAHMANBARIA");
    expect(normalizeDistrictCode("Nawabganj")).toBe("CHAPAINAWABGANJ");
    expect(normalizeDistrictCode("Jhalokati")).toBe("JHALAKATHI");
    expect(normalizeDistrictCode("Cox's Bazar")).toBe("COXS_BAZAR");
    expect(normalizeDistrictCode("Unknown District")).toBeNull();
  });
});

describe("Heatmap supply-to-demand classification & privacy suppression", () => {
  it("classifies exact ratio thresholds accurately", () => {
    expect(classifySupplyDemandRatio(2, 10, false).tier).toBe("CRITICAL");
    expect(classifySupplyDemandRatio(5, 10, false).tier).toBe("HIGH");
    expect(classifySupplyDemandRatio(8, 10, false).tier).toBe("MODERATE");
    expect(classifySupplyDemandRatio(10, 10, false).tier).toBe("BALANCED");
    expect(classifySupplyDemandRatio(15, 10, false).tier).toBe("SURPLUS");
  });

  it("handles zero demand, zero supply, and suppression safely", () => {
    const noDemand = classifySupplyDemandRatio(10, 0, false);
    expect(noDemand.tier).toBe("NO_DEMAND");
    expect(noDemand.ratio).toBeNull();

    const zeroSupply = classifySupplyDemandRatio(0, 10, false);
    expect(zeroSupply.tier).toBe("CRITICAL");
    expect(zeroSupply.ratio).toBe(0);

    const suppressed = classifySupplyDemandRatio(10, 10, true);
    expect(suppressed.tier).toBe("SUPPRESSED");
    expect(suppressed.ratio).toBeNull();
  });

  it("respects suppression across all three map modes", () => {
    const suppressedRow = makeRow({
      district_code: "BARGUNA",
      demand_band: null,
      supply_band: null,
      gap_band: null,
      suppressed: true,
    });
    for (const mode of ["SHORTAGE", "DEMAND", "AVAILABILITY"] as const) {
      const style = getMapStyleForMode(suppressedRow, mode);
      expect(style.fill).toBe("#cbd5e1");
      expect(style.statusEn).toContain("Suppressed");
    }
  });

  it("computes nationwide summary without exposing suppressed counts", () => {
    const summary = computeNationwideSummary([
      makeRow({ district_code: "DHAKA", demand_band: "20+", supply_band: "10-19", gap_band: "DEMAND_HIGHER" }),
      makeRow({ district_code: "SYLHET", demand_band: "5-9", supply_band: "10-19", gap_band: "SUPPLY_HIGHER" }),
      makeRow({ district_code: "NOAKHALI", demand_band: "0", supply_band: "5-9", gap_band: "SUPPLY_HIGHER" }),
      makeRow({ district_code: "BARGUNA", demand_band: null, supply_band: null, gap_band: null, suppressed: true }),
    ]);

    expect(summary.totalDistricts).toBe(4);
    expect(summary.publishedDistricts).toBe(3);
    expect(summary.suppressedDistricts).toBe(1);
    expect(summary.shortageDistricts).toBe(1);
    expect(summary.balancedOrSurplusDistricts).toBe(1);
    expect(summary.noDemandDistricts).toBe(1);
    expect(classifyDistrictBand(makeRow({ demand_band: "0", supply_band: "5-9" })).tier).toBe("NO_DEMAND");
  });
});
