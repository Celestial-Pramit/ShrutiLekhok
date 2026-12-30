import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { validateGeneratedAnswer } from "@/lib/assistant/grounding-guard";
import { handleDeterministicAssistant } from "@/lib/assistant/deterministic";
import { getFaqBundle } from "@/lib/assistant/policy-faq";
import { getServerEnv } from "@/lib/env";
import type { AppSupabaseClient } from "@/lib/supabase/rpc";

const OFFICIAL_PDF =
  "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf";

function mockDb(
  handlers: Record<
    string,
    (args?: Record<string, unknown>) => { data: unknown; error: unknown }
  > = {},
): AppSupabaseClient {
  return {
    rpc: vi.fn(async (name: string, args?: Record<string, unknown>) => {
      const fn = handlers[name];
      return fn ? fn(args) : { data: null, error: null };
    }),
  } as unknown as AppSupabaseClient;
}

describe("All 8 platform guides in English and Bangla (deterministic)", () => {
  const cases: Array<["en" | "bn", string, string]> = [
    ["en", "How do I invite a scribe?", "/student/plans/[id]/matches"],
    ["bn", "শ্রুতিলেখককে কীভাবে আমন্ত্রণ জানাব?", "/student/plans/[id]/matches"],
    ["en", "How do I find a backup scribe?", "BACKUP"],
    ["bn", "বিকল্প শ্রুতিলেখক কীভাবে খুঁজব?", "BACKUP"],
    ["en", "How do I create an exam plan?", "/student/plans/new"],
    ["bn", "পরীক্ষার প্ল্যান তৈরি করব কীভাবে?", "/student/plans/new"],
    ["en", "How do I become a scribe?", "/scribe/profile"],
    ["bn", "আমি শ্রুতিলেখক হতে চাই", "/scribe/profile"],
    ["en", "How can I update availability?", "/scribe/availability"],
    ["bn", "ফাঁকা সময় কীভাবে যোগ করব?", "/scribe/availability"],
    ["en", "When can I contact a confirmed scribe?", "/messages/[conversationId]"],
    ["bn", "কখন নম্বর দেখা যাবে ও যোগাযোগ করতে পারব?", "/messages/[conversationId]"],
    ["en", "How do I report a problem?", "CONTACT_SHARING"],
    ["bn", "কোনো সমস্যা রিপোর্ট করব কীভাবে?", "CONTACT_SHARING"],
    ["en", "How can I share my impact card?", "My Impact"],
    ["bn", "আমার ইমপ্যাক্ট কার্ড ও ব্যাজ শেয়ার করব কীভাবে?", "My Impact"],
  ];

  it.each(cases)(
    "routes [%s] %s deterministically with zero model calls",
    async (locale, message, expectedSnippet) => {
      const { bundle, mode } = getFaqBundle(locale);
      const res = await handleDeterministicAssistant(
        mockDb(),
        "STUDENT",
        { message, locale },
        bundle,
        mode,
      );
      expect(res.status).toBe("ANSWER");
      expect(res.modelInvoked).toBe(false);
      expect(res.reply).toContain(expectedSnippet);
    },
  );
});

describe("validateGeneratedAnswer (citation & URL guard)", () => {
  const passages = [
    {
      title: "Policy 2025",
      issue_date: "2025-12-10",
      section_ref: "Schedule 1 row 7",
      source_url: OFFICIAL_PDF,
      reviewed_text: "For HSC, maximum scribe education is Class 10 under §9.",
    },
  ];

  it("accepts answers using only retrieved URLs and sections", () => {
    const res = validateGeneratedAnswer(
      `Under Schedule 1 row 7 and §9 (${OFFICIAL_PDF}#page=6), max is Class 10.`,
      passages,
    );
    expect(res).toEqual({ ok: true });
  });

  it("rejects invented external URLs", () => {
    const res = validateGeneratedAnswer(
      "See https://evil-example.com/fake-policy for details.",
      passages,
    );
    expect(res).toEqual({ ok: false, reason: "INVENTED_URL" });
  });

  it("rejects fabricated section or schedule references", () => {
    expect(
      validateGeneratedAnswer("Per §99 this is guaranteed.", passages),
    ).toEqual({ ok: false, reason: "INVENTED_SECTION" });

    expect(
      validateGeneratedAnswer("Fill Schedule 9 immediately.", passages),
    ).toEqual({ ok: false, reason: "INVENTED_SCHEDULE" });
  });
});

describe("Provider-specific AI_MODEL defaults", () => {
  it("uses deepseek default for deepseek provider and gemini default for gemini", () => {
    const prevProvider = process.env.AI_PROVIDER;
    const prevModel = process.env.AI_MODEL;
    delete process.env.AI_MODEL;

    process.env.AI_PROVIDER = "deepseek";
    expect(getServerEnv().AI_MODEL).toBe("deepseek-v4.1-flash:free");

    process.env.AI_PROVIDER = "gemini";
    expect(getServerEnv().AI_MODEL).toBe("gemini-2.5-flash");

    if (prevProvider !== undefined) process.env.AI_PROVIDER = prevProvider;
    else delete process.env.AI_PROVIDER;
    if (prevModel !== undefined) process.env.AI_MODEL = prevModel;
    else delete process.env.AI_MODEL;
  });
});

describe("Application-level POST /api/assistant route evaluation", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("rejects mixed unrelated request with zero DB and zero fetch calls", async () => {
    const fetchSpy = vi.fn();
    const createClientSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.doMock("@/lib/auth/session", () => ({
      requireActionProfile: vi.fn(async () => ({
        ok: true,
        data: { id: "app-eval-mixed", displayName: "Demo", role: "STUDENT" },
      })),
    }));
    vi.doMock("@/lib/supabase/server", () => ({ createClient: createClientSpy }));

    const { POST } = await import("@/app/api/assistant/route");
    const res = await POST(
      new NextRequest("http://localhost:3000/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "How do I invite a scribe and book a flight?",
          locale: "en",
        }),
      }),
    );
    const json = (await res.json()) as {
      ok: boolean;
      data: { status: string; toolsUsed: string[] };
    };
    expect(json.data.status).toBe("OUT_OF_SCOPE");
    expect(json.data.toolsUsed).toEqual([]);
    expect(createClientSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("blocks PII before any provider or DB call", async () => {
    const fetchSpy = vi.fn();
    const createClientSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.doMock("@/lib/auth/session", () => ({
      requireActionProfile: vi.fn(async () => ({
        ok: true,
        data: { id: "app-eval-pii", displayName: "Demo", role: "STUDENT" },
      })),
    }));
    vi.doMock("@/lib/supabase/server", () => ({ createClient: createClientSpy }));

    const { POST } = await import("@/app/api/assistant/route");
    const res = await POST(
      new NextRequest("http://localhost:3000/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Check scribe policy for student@example.com 01712345678",
          locale: "en",
        }),
      }),
    );
    const json = (await res.json()) as {
      data: { status: string; fallbackKey: string };
    };
    expect(json.data.status).toBe("SAFE_ABSTENTION");
    expect(json.data.fallbackKey).toBe("privacy");
    expect(createClientSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("sends draft-tagged prefetched reference to DeepSeek agent and falls back cleanly on provider failure", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    vi.stubGlobal("fetch", fetchSpy);
    process.env.AI_ENABLED = "true";
    process.env.AI_PROVIDER = "deepseek";
    process.env.TOKEN_HARBOR_API_KEY = "thk_test_placeholder_key";

    vi.doMock("@/lib/auth/session", () => ({
      requireActionProfile: vi.fn(async () => ({
        ok: true,
        data: { id: "app-eval-empty", displayName: "Demo", role: "STUDENT" },
      })),
    }));
    vi.doMock("@/lib/supabase/server", () => ({
      createClient: vi.fn(async () =>
        mockDb({
          get_policy_faqs: () => ({ data: null, error: null }),
          get_official_link: () => ({
            data: {
              title: "Policy 2025",
              issue_date: "2025-12-10",
              url: OFFICIAL_PDF,
              section: "Schedule 2",
            },
            error: null,
          }),
          search_policy: () => ({ data: [], error: null }),
        }),
      ),
    }));

    const { POST } = await import("@/app/api/assistant/route");
    const res = await POST(
      new NextRequest("http://localhost:3000/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Explain the Bangladesh 2025 scribe policy",
          locale: "en",
        }),
      }),
    );
    const json = (await res.json()) as {
      data: { status: string; mode: string };
    };
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const sentBody = String(fetchSpy.mock.calls[0]?.[1]?.body ?? "");
    expect(sentBody).toContain("DRAFT_PENDING_HUMAN_REVIEW");
    expect(json.data.mode).toBe("DETERMINISTIC_FALLBACK");
    expect(json.data.status).toBe("SAFE_ABSTENTION");

    process.env.AI_ENABLED = "false";
    delete process.env.TOKEN_HARBOR_API_KEY;
    vi.unstubAllGlobals();
  });
});
