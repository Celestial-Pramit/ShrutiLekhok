import { describe, expect, it } from "vitest";
import { tryRunAiAssistant } from "@/lib/assistant/agent";
import { assistantRequestSchema } from "@/lib/assistant/deterministic";
import { getFaqBundle, suggestFaqs } from "@/lib/assistant/policy-faq";
import { checkAssistantRateLimit } from "@/lib/assistant/rate-limit";
import type { AppSupabaseClient } from "@/lib/supabase/rpc";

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

describe("AI disabled fallback", () => {
  it("returns null cleanly when AI_ENABLED is false or API key is missing", async () => {
    const prevEnabled = process.env.AI_ENABLED;
    const prevKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    process.env.AI_ENABLED = "false";
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    const { bundle, mode } = getFaqBundle("en");
    const result = await tryRunAiAssistant(
      {} as AppSupabaseClient,
      "STUDENT",
      "POLICY",
      { message: "What is a scribe?", locale: "en" },
      bundle,
      mode,
      null,
    );
    expect(result).toBeNull();

    if (prevEnabled !== undefined) process.env.AI_ENABLED = prevEnabled;
    if (prevKey !== undefined) {
      process.env.GOOGLE_GENERATIVE_AI_API_KEY = prevKey;
    }
  });
});

describe("bilingual FAQ bundle fallback", () => {
  it("falls back to saved bundle when live payload is absent or invalid", () => {
    const bn = getFaqBundle("bn");
    expect(bn.mode).toBe("saved");
    expect(bn.bundle.locale).toBe("bn");
    expect(bn.bundle.topics.length).toBeGreaterThan(0);

    const invalid = getFaqBundle("en", { bad: true });
    expect(invalid.mode).toBe("saved");
    expect(invalid.bundle.locale).toBe("en");
  });

  it("suggests up to 3 relevant bilingual FAQ entries", () => {
    const { bundle } = getFaqBundle("en");
    const suggestions = suggestFaqs(bundle, "How much extra time can I get?");
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.length).toBeLessThanOrEqual(3);
  });
});

describe("checkAssistantRateLimit", () => {
  it("allows normal bursts and throttles after the window cap", () => {
    const userId = "rate-limit-test-user";
    for (let i = 0; i < 20; i++) {
      expect(checkAssistantRateLimit(userId).allowed).toBe(true);
    }
    const blocked = checkAssistantRateLimit(userId);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
