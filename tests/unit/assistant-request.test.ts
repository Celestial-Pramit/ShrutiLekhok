import { describe, expect, it } from "vitest";
import { assistantRequestSchema } from "@/lib/assistant/deterministic";

const VALID_UUID = "11111111-1111-4111-8111-111111111111";

describe("assistantRequestSchema", () => {
  it("accepts valid Bangla and English policy questions", () => {
    expect(
      assistantRequestSchema.safeParse({
        message: "আমার এইচএসসি পরীক্ষার জন্য কোন শ্রেণির শ্রুতিলেখক নিতে পারব?",
        locale: "bn",
      }).success,
    ).toBe(true);

    expect(
      assistantRequestSchema.safeParse({
        message: "What is left before my exam?",
        locale: "en",
        planId: VALID_UUID,
      }).success,
    ).toBe(true);
  });

  it("rejects empty or oversized messages", () => {
    expect(
      assistantRequestSchema.safeParse({ message: "   ", locale: "en" })
        .success,
    ).toBe(false);
    expect(
      assistantRequestSchema.safeParse({
        message: "x".repeat(601),
        locale: "en",
      }).success,
    ).toBe(false);
  });

  it("validates optional academic check enum inputs", () => {
    expect(
      assistantRequestSchema.safeParse({
        message: "Check eligibility",
        candidateLevel: "SSC",
        scribeEducationLevel: "CLASS_8",
      }).success,
    ).toBe(true);
    expect(
      assistantRequestSchema.safeParse({
        message: "Check eligibility",
        candidateLevel: "INVALID",
      }).success,
    ).toBe(false);
  });
});
