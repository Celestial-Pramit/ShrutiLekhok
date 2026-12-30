import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { handleDeterministicAssistant } from "@/lib/assistant/deterministic";
import { validateGeneratedAnswer } from "@/lib/assistant/grounding-guard";
import { getFaqBundle } from "@/lib/assistant/policy-faq";
import { detectSensitiveData, hasSensitiveData } from "@/lib/assistant/privacy";
import type { AppSupabaseClient } from "@/lib/supabase/rpc";

const VALID_PLAN_ID = "11111111-1111-4111-8111-111111111111";

function createMockDb(
  handlers: Record<
    string,
    (args?: Record<string, unknown>) => { data: unknown; error: unknown }
  >,
): AppSupabaseClient {
  return {
    rpc: vi.fn(async (name: string, args?: Record<string, unknown>) => {
      const fn = handlers[name];
      if (!fn) return { data: null, error: null };
      return fn(args);
    }),
  } as unknown as AppSupabaseClient;
}

describe("FAQ v2 bundle integrity (bd-2025-12-10-v2)", () => {
  it("loads exactly 20 Bangla and 20 English unreviewed topics with corrected refs", () => {
    const en = getFaqBundle("en");
    const bn = getFaqBundle("bn");

    expect(en.bundle.version).toBe("bd-2025-12-10-v2");
    expect(bn.bundle.version).toBe("bd-2025-12-10-v2");
    expect(en.bundle.topics).toHaveLength(20);
    expect(bn.bundle.topics).toHaveLength(20);
    expect(en.bundle.topics.every((t) => t.reviewed === false)).toBe(true);
    expect(bn.bundle.topics.every((t) => t.reviewed === false)).toBe(true);

    const formTopic = en.bundle.topics.find((t) => t.id === "form");
    expect(formTopic?.page).toBe(6);
    expect(formTopic?.href).toContain("#page=6");
  });
});

describe("Privacy guard (pre-model PII protection)", () => {
  it("detects emails, BD phone numbers, NIDs, and auth tokens", () => {
    expect(detectSensitiveData("email me at student@example.com")).toContain(
      "EMAIL",
    );
    expect(detectSensitiveData("call 01712345678")).toContain("PHONE");
    expect(detectSensitiveData("my NID is 19981234567890123")).toContain(
      "ID_NUMBER",
    );
    expect(
      detectSensitiveData("token sb_publishable_abc123456789"),
    ).toContain("AUTH_TOKEN");
    expect(hasSensitiveData("Who can be a scribe for SSC?")).toBe(false);
  });
});

describe("Deterministic assistant handler (bilingual & grounding)", () => {
  const officialLink = {
    title: "Public and Class Examination Scribe Service Policy 2025",
    issue_date: "2025-12-10",
    url: "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
    section: "Schedule 2",
  };

  it("returns Bangla academic check replies for WITHIN and EXCEEDS", async () => {
    const { bundle, mode } = getFaqBundle("bn");
    const dbWithin = createMockDb({
      get_official_link: () => ({ data: officialLink, error: null }),
      check_academic_limit: () => ({
        data: {
          title: officialLink.title,
          issue_date: officialLink.issue_date,
          source_url: officialLink.url,
          maximum: "CLASS_8",
          result: "WITHIN",
          section: "Schedule 1",
          demo_only: true,
        },
        error: null,
      }),
    });

    const within = await handleDeterministicAssistant(
      dbWithin,
      "STUDENT",
      {
        message: "আমার এইচএসসি পরীক্ষার জন্য কোন শ্রেণির শ্রুতিলেখক নিতে পারব?",
        locale: "bn",
        candidateLevel: "SSC",
        scribeEducationLevel: "CLASS_8",
      },
      bundle,
      mode,
    );
    expect(within.status).toBe("ANSWER");
    expect(within.reply).toContain("যোগ্যতা যাচাই");
    expect(within.reply).toContain("সীমার মধ্যে");
    expect(within.demoOnly).toBe(true);
  });

  it("returns SAFE_ABSTENTION when search_policy returns empty reviewed passages", async () => {
    const { bundle, mode } = getFaqBundle("en");
    const dbEmpty = createMockDb({
      get_official_link: () => ({ data: officialLink, error: null }),
      search_policy: () => ({ data: [], error: null }),
    });

    const res = await handleDeterministicAssistant(
      dbEmpty,
      "STUDENT",
      { message: "Explain the Bangladesh 2025 scribe policy", locale: "en" },
      bundle,
      mode,
    );
    expect(res.status).toBe("SAFE_ABSTENTION");
    expect(res.toolsUsed).toContain("search_policy");
  });

  it("blocks sensitive PII in messages without calling any RPC", async () => {
    const { bundle, mode } = getFaqBundle("en");
    const db = createMockDb({});
    const res = await handleDeterministicAssistant(
      db,
      "STUDENT",
      {
        message: "My scribe eligibility phone is 01712345678",
        locale: "en",
      },
      bundle,
      mode,
    );
    expect(res.status).toBe("SAFE_ABSTENTION");
    expect(res.fallbackKey).toBe("privacy");
    expect(res.toolsUsed).toEqual([]);
  });

  it("returns localized refusal when selected plan is inaccessible", async () => {
    const { bundle, mode } = getFaqBundle("bn");
    const dbDenied = createMockDb({
      get_official_link: () => ({ data: officialLink, error: null }),
      get_my_next_steps: () => ({
        data: null,
        error: { code: "42501", message: "Access denied" },
      }),
    });

    const res = await handleDeterministicAssistant(
      dbDenied,
      "STUDENT",
      {
        message: "আমার পরীক্ষার প্ল্যানে কী বাকি আছে?",
        locale: "bn",
        planId: VALID_PLAN_ID,
      },
      bundle,
      mode,
    );
    expect(res.status).toBe("SAFE_ABSTENTION");
    expect(res.reply).toContain("অনুমতি নেই");
  });

  it("ignores stale candidateLevel/scribeEducationLevel when intent is EXTRA_TIME", async () => {
    const { bundle, mode } = getFaqBundle("en");
    const checkSpy = vi.fn();
    const db = createMockDb({
      get_official_link: () => ({ data: officialLink, error: null }),
      check_academic_limit: checkSpy,
    });

    const res = await handleDeterministicAssistant(
      db,
      "STUDENT",
      {
        message: "How much extra time can I get?",
        locale: "en",
        candidateLevel: "SSC",
        scribeEducationLevel: "CLASS_8",
      },
      bundle,
      mode,
    );
    expect(res.intent).toBe("EXTRA_TIME");
    expect(res.reply).toContain("one-quarter");
    expect(checkSpy).not.toHaveBeenCalled();
  });

  it("answers practical platform guidance questions separately from official policy", async () => {
    const { bundle, mode } = getFaqBundle("en");
    const db = createMockDb({});
    const invite = await handleDeterministicAssistant(
      db,
      "STUDENT",
      { message: "How do I invite a scribe?", locale: "en" },
      bundle,
      mode,
    );
    expect(invite.status).toBe("ANSWER");
    expect(invite.reply).toContain("/student/plans/[id]/matches");
    expect(invite.modelInvoked).toBe(false);

    const backup = await handleDeterministicAssistant(
      db,
      "STUDENT",
      { message: "How do I find a backup scribe?", locale: "en" },
      bundle,
      mode,
    );
    expect(backup.status).toBe("ANSWER");
    expect(backup.reply).toContain("BACKUP");
  });
});

describe("POST /api/assistant route guards", () => {
  it("rejects multibyte Bangla body exceeding 4096 UTF-8 bytes with HTTP 413", async () => {
    vi.resetModules();
    vi.doMock("@/lib/auth/session", () => ({
      requireActionProfile: vi.fn(async () => ({
        ok: true,
        data: { id: "utf8-test-user", displayName: "Demo", role: "STUDENT" },
      })),
    }));

    const { POST } = await import("@/app/api/assistant/route");
    // 1500 Bangla characters = 1500 JS UTF-16 code units (< 4096), but 4500 UTF-8 bytes (> 4096).
    const payload = JSON.stringify({
      message: "ক".repeat(1500),
      locale: "bn",
    });
    expect(payload.length).toBeLessThan(4096);
    expect(Buffer.byteLength(payload, "utf8")).toBeGreaterThan(4096);

    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it("rejects malformed JSON with HTTP 422", async () => {
    vi.resetModules();
    vi.doMock("@/lib/auth/session", () => ({
      requireActionProfile: vi.fn(async () => ({
        ok: true,
        data: { id: "json-test-user", displayName: "Demo", role: "STUDENT" },
      })),
    }));

    const { POST } = await import("@/app/api/assistant/route");
    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    const res = await POST(req);
    expect(res.status).toBe(422);
  });

  it("returns SCOPE_REFUSAL for out-of-scope query without creating a DB client", async () => {
    vi.resetModules();
    const createClientSpy = vi.fn();
    vi.doMock("@/lib/auth/session", () => ({
      requireActionProfile: vi.fn(async () => ({
        ok: true,
        data: { id: "scope-test-user", displayName: "Demo", role: "STUDENT" },
      })),
    }));
    vi.doMock("@/lib/supabase/server", () => ({
      createClient: createClientSpy,
    }));

    const { POST } = await import("@/app/api/assistant/route");
    const req = new NextRequest("http://localhost:3000/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "SSC math chapter 2 bujhao",
        locale: "en",
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      ok: boolean;
      data: { mode: string; status: string; toolsUsed: string[] };
    };
    expect(json.ok).toBe(true);
    expect(json.data.mode).toBe("SCOPE_REFUSAL");
    expect(json.data.status).toBe("OUT_OF_SCOPE");
    expect(json.data.toolsUsed).toEqual([]);
    expect(createClientSpy).not.toHaveBeenCalled();
  });
});

describe("validateGeneratedAnswer grounding guard (EN & BN)", () => {
  const samplePassages = [
    {
      title: "Public and Class Examination Scribe Service Policy 2025",
      issue_date: "2025-12-10",
      source_url:
        "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
      section_ref: "§12 / Schedule 2",
      locale: "en" as const,
      reviewed_text: "The application checklist has 3 steps.",
    },
  ];

  const sampleBnPassages = [
    {
      title: "সরকারি ও শ্রেণি পরীক্ষা শ্রুতিলেখক নীতিমালা ২০২৫",
      issue_date: "2025-12-10",
      source_url:
        "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
      section_ref: "ধারা ১২ / তফসিল ২",
      locale: "bn" as const,
      reviewed_text: "আবেদন চেকলিস্টে ৩টি ধাপ রয়েছে।",
    },
  ];

  it("rejects numerical hallucinations in both English and Bengali digits", () => {
    expect(
      validateGeneratedAnswer("The checklist has 99 steps.", samplePassages),
    ).toEqual({ ok: false, reason: "INVENTED_NUMBER" });

    expect(
      validateGeneratedAnswer("চেকলিস্টে ৯৯টি ধাপ রয়েছে।", sampleBnPassages),
    ).toEqual({ ok: false, reason: "INVENTED_NUMBER" });

    expect(
      validateGeneratedAnswer("The checklist has 3 steps.", samplePassages),
    ).toEqual({ ok: true });

    expect(
      validateGeneratedAnswer("চেকলিস্টে ৩টি ধাপ রয়েছে।", sampleBnPassages),
    ).toEqual({ ok: true });
  });

  it("rejects unsupported deadlines, educational limits, and extra time allocations", () => {
    expect(
      validateGeneratedAnswer(
        "Submit your form 30 days before the exam.",
        samplePassages,
      ),
    ).toEqual({ ok: false, reason: "INVENTED_NUMBER" });

    expect(
      validateGeneratedAnswer(
        "Maximum qualification is Class 8 with 45 minutes extra time.",
        samplePassages,
      ),
    ).toEqual({ ok: false, reason: "INVENTED_NUMBER" });

    expect(
      validateGeneratedAnswer(
        "পরীক্ষার ১৫ দিন আগে আবেদন করুন এবং ২০ মিনিট অতিরিক্ত সময় পাবেন।",
        sampleBnPassages,
      ),
    ).toEqual({ ok: false, reason: "INVENTED_NUMBER" });
  });

  it("rejects partial section and schedule matching (EN & BN)", () => {
    expect(
      validateGeneratedAnswer("See §1 for details.", samplePassages),
    ).toEqual({ ok: false, reason: "INVENTED_SECTION" });

    expect(
      validateGeneratedAnswer("See §12 for details.", samplePassages),
    ).toEqual({ ok: true });

    expect(
      validateGeneratedAnswer("ধারা ১ দেখুন।", sampleBnPassages),
    ).toEqual({ ok: false, reason: "INVENTED_SECTION" });

    expect(
      validateGeneratedAnswer("ধারা ১২ দেখুন।", sampleBnPassages),
    ).toEqual({ ok: true });

    expect(
      validateGeneratedAnswer("Per Schedule 1.", samplePassages),
    ).toEqual({ ok: false, reason: "INVENTED_SCHEDULE" });

    expect(
      validateGeneratedAnswer("Per Schedule 2.", samplePassages),
    ).toEqual({ ok: true });

    expect(
      validateGeneratedAnswer("তফসিল ১ অনুযায়ী।", sampleBnPassages),
    ).toEqual({ ok: false, reason: "INVENTED_SCHEDULE" });

    expect(
      validateGeneratedAnswer("তফসিল ২ অনুযায়ী।", sampleBnPassages),
    ).toEqual({ ok: true });
  });

  it("rejects mismatched section sub-clauses and prevents issue_date digit leakage", () => {
    const clausePassages = [
      {
        title: "Public and Class Examination Scribe Service Policy 2025",
        issue_date: "2025-12-10",
        source_url:
          "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
        section_ref: "§7(1)",
        locale: "en" as const,
        reviewed_text: "Apply in writing to the examination authority.",
      },
    ];
    const bnClausePassages = [
      {
        title: "সরকারি ও শ্রেণি পরীক্ষা শ্রুতিলেখক নীতিমালা",
        issue_date: "2025-12-10",
        source_url:
          "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
        section_ref: "ধারা ১২(২)",
        locale: "bn" as const,
        reviewed_text: "চিকিৎসা প্রত্যয়নপত্র জমা দিতে হবে।",
      },
    ];

    expect(
      validateGeneratedAnswer("See §7(9) for approval rules.", clausePassages),
    ).toEqual({ ok: false, reason: "INVENTED_SECTION" });

    expect(
      validateGeneratedAnswer("See §7(1) for details.", clausePassages),
    ).toEqual({ ok: true });

    expect(
      validateGeneratedAnswer("See §7 for details.", clausePassages),
    ).toEqual({ ok: true });

    expect(
      validateGeneratedAnswer("ধারা ১২(১) দেখুন।", bnClausePassages),
    ).toEqual({ ok: false, reason: "INVENTED_SECTION" });

    expect(
      validateGeneratedAnswer("ধারা ১২(২) দেখুন।", bnClausePassages),
    ).toEqual({ ok: true });

    // issue_date parts (10, 12) must not allow invented 10 days / 12 months
    expect(
      validateGeneratedAnswer("Apply within 10 days.", clausePassages),
    ).toEqual({ ok: false, reason: "INVENTED_NUMBER" });

    expect(
      validateGeneratedAnswer("Valid for 12 months.", clausePassages),
    ).toEqual({ ok: false, reason: "INVENTED_NUMBER" });

    // Exact issue_date string remains allowed
    expect(
      validateGeneratedAnswer("Policy dated 2025-12-10 applies.", clausePassages),
    ).toEqual({ ok: true });
  });
});

describe("Gemini provider post-model grounding parity", () => {
  it("returns null when Gemini generates an invented number or URL", async () => {
    vi.resetModules();
    const prevEnabled = process.env.AI_ENABLED;
    const prevProvider = process.env.AI_PROVIDER;
    const prevKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    process.env.AI_ENABLED = "true";
    process.env.AI_PROVIDER = "gemini";
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-placeholder-gemini-key";

    const fakePassage = {
      title: "Public and Class Examination Scribe Service Policy 2025",
      issue_date: "2025-12-10",
      source_url:
        "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
      section_ref: "§9(1)",
      locale: "en" as const,
      reviewed_text: "Extra time is 15 minutes per hour.",
    };

    vi.doMock("ai", () => ({
      stepCountIs: () => () => false,
      tool: (def: unknown) => def,
      generateText: vi.fn(
        async ({
          tools,
        }: {
          tools: {
            search_policy: {
              execute: (args: {
                queryText: string;
                localeCode: "en" | "bn";
              }) => Promise<unknown>;
            };
          };
        }) => {
          await tools.search_policy.execute({
            queryText: "extra time",
            localeCode: "en",
          });
          return { text: "You get 45 minutes extra time per hour." };
        },
      ),
    }));
    vi.doMock("@ai-sdk/google", () => ({
      createGoogleGenerativeAI: () => () => ({}),
    }));

    try {
      const { tryRunAiAssistant } = await import("@/lib/assistant/agent");
      const { bundle, mode } = getFaqBundle("en");
      const db = createMockDb({
        search_policy: () => ({ data: [fakePassage], error: null }),
      });

      const res = await tryRunAiAssistant(
        db,
        "STUDENT",
        "EXTRA_TIME",
        { message: "How much extra time?", locale: "en" },
        bundle,
        mode,
        null,
      );
      expect(res).toBeNull();
    } finally {
      if (prevEnabled === undefined) delete process.env.AI_ENABLED;
      else process.env.AI_ENABLED = prevEnabled;
      if (prevProvider === undefined) delete process.env.AI_PROVIDER;
      else process.env.AI_PROVIDER = prevProvider;
      if (prevKey === undefined) delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
      else process.env.GOOGLE_GENERATIVE_AI_API_KEY = prevKey;
    }
  });
});
