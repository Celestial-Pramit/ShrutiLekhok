import { describe, expect, it } from "vitest";
import { getFaqBundle, suggestFaqs } from "../../lib/assistant/policy-faq";
import { readFileSync } from "node:fs";
import saved from "../../config/assistant-bd.json";

describe("Board scan corrections", () => {
  it("ships the same source snapshot for database and fallback", () => {
    const sql = readFileSync("supabase/migrations/20261230191700_policy_corrections.sql", "utf8");
    expect(JSON.parse(sql.split("$kb$")[1] ?? "")).toEqual(saved);
  });
  for (const locale of ["en", "bn"] as const) {
    it(`keeps ${locale} citations and review state on version mismatch`, () => {
      const { mode, bundle } = getFaqBundle(locale, { ...getFaqBundle(locale).bundle, version: "old" });
      expect(mode).toBe("saved");
      expect(bundle.topics).toHaveLength(20);
      expect(bundle.topics.every(t => !t.reviewed)).toBe(true);
      expect(bundle.topics.find(t => t.id === "form")?.page).toBe(6);
      expect(bundle.topics.find(t => t.id === "extra_time")?.section).toBe("§9(1)");
      expect(suggestFaqs(bundle, "zzzzzz")).toEqual([]);
    });
  }
});
