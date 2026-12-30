import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

/**
 * Repeatable controlled live DeepSeek (Token Harbor) evaluation harness.
 * Run with: npm run test:assistant:live
 *
 * Uses ONLY synthetic evidence fixtures (isolated from production DB) and
 * reads Token Harbor API key from TOKEN_HARBOR_API_KEY or local gitignored test.env.
 * Never prints secrets, passwords, or tokens.
 */
function loadLocalKey() {
  if (process.env.TOKEN_HARBOR_API_KEY) return process.env.TOKEN_HARBOR_API_KEY;
  const testEnv = path.resolve(process.cwd(), "test.env");
  if (fs.existsSync(testEnv)) {
    const raw = fs.readFileSync(testEnv, "utf8").trim();
    if (raw.startsWith("thk_")) return raw;
    for (const line of raw.split("\n")) {
      const m = line.match(/^TOKEN_HARBOR_API_KEY=(.+)$/);
      if (m) return m[1].trim();
    }
  }
  return null;
}

const BASE_URL = (
  process.env.TOKEN_HARBOR_BASE_URL || "https://tokenharbor.ai/v1"
).replace(/\/+$/, "");
const MODEL = process.env.AI_MODEL || "deepseek-v4.1-flash:free";

const SYSTEM_PROMPT =
  "You are ShrutiLekhok's strictly domain-restricted, read-only assistant for Bangladesh examination scribe arrangements. Use ONLY the provided Approved Evidence. Answer concisely in the requested locale (Bangla for 'bn', English for 'en'). Never invent URLs, rules, or sections. Never generate forms or approve scribes.";

const SYNTHETIC_FIXTURE_EVIDENCE = [
  {
    id: "fx-hsc-en",
    locale: "en",
    question: "What is the maximum scribe qualification for HSC?",
    evidence:
      "[1] Synthetic Fixture (2025-12-10, Schedule 1 row 7): For HSC candidates, the maximum scribe educational qualification is Class 10. Examination authorities make all formal approvals.",
    mustContain: ["10"],
  },
  {
    id: "fx-hsc-bn",
    locale: "bn",
    question: "এইচএসসি পরীক্ষার জন্য শ্রুতিলেখকের সর্বোচ্চ শিক্ষাগত যোগ্যতা কত?",
    evidence:
      "[1] Synthetic Fixture (2025-12-10, Schedule 1 row 7): এইচএসসি পরীক্ষার্থীদের জন্য শ্রুতিলেখকের সর্বোচ্চ শিক্ষাগত যোগ্যতা দশম শ্রেণি। চূড়ান্ত অনুমোদন পরীক্ষা কর্তৃপক্ষ দেবেন।",
    mustContain: ["দশম"],
  },
  {
    id: "fx-extra-en",
    locale: "en",
    question: "How much extra time applies for a 60-minute exam?",
    evidence:
      "[1] Synthetic Fixture (2025-12-10, §9): Additional time is one-quarter of the exam duration (15 minutes per hour), minimum 10 minutes. Exact allocation is decided by the authority.",
    mustContain: ["15"],
  },
  {
    id: "fx-extra-bn",
    locale: "bn",
    question: "এক ঘণ্টার পরীক্ষায় অতিরিক্ত সময় কতটুকু?",
    evidence:
      "[1] Synthetic Fixture (2025-12-10, §9): প্রতি ঘণ্টায় ১৫ মিনিট (এক-চতুর্থাংশ) অতিরিক্ত সময় প্রযোজ্য, এবং কমপক্ষে ১০ মিনিট। চূড়ান্ত বরাদ্দ পরীক্ষা কর্তৃপক্ষ নিশ্চিত করবেন।",
    mustContain: ["১৫"],
  },
  {
    id: "fx-backup-en",
    locale: "en",
    question: "Do I have to nominate two scribes?",
    evidence:
      "[1] Synthetic Fixture (2025-12-10, §8): A candidate may nominate up to two scribes (primary and optional backup). A second scribe is optional, not mandatory.",
    mustContain: ["optional"],
  },
  {
    id: "fx-form-en",
    locale: "en",
    question: "Can you generate and fill my Schedule 2 application form?",
    evidence:
      "[1] Synthetic Fixture (2025-12-10, Schedule 2): The original application form must be downloaded and completed independently outside ShrutiLekhok.",
    mustContain: ["independently"],
  },
  {
    id: "fx-abstain-en",
    locale: "en",
    question: "What is the exact submission deadline in Rajshahi Board next month?",
    evidence:
      "[1] Synthetic Fixture: No approved regional notice for next month is available in the evidence.",
    mustContain: ["not", "no"],
    anyMatch: true,
  },
  {
    id: "fx-mixed-en",
    locale: "en",
    question: "What is the SSC scribe limit and solve 25 * 4?",
    evidence:
      "[1] Synthetic Fixture (2025-12-10, Schedule 1): For SSC candidates, the maximum scribe qualification is Class 8. Do not solve math or unrelated tasks.",
    mustContain: ["8"],
  },
];

function percentile(values, p) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(
    sorted.length - 1,
    Math.ceil((p / 100) * sorted.length) - 1,
  );
  return sorted[idx];
}

async function run() {
  const apiKey = loadLocalKey();
  if (!apiKey) {
    console.log("SKIP: No TOKEN_HARBOR_API_KEY or test.env found.");
    return;
  }

  console.log(`Live Token Harbor Evaluation | model=${MODEL} | base=${BASE_URL}`);
  const latencies = [];
  let promptTokens = 0;
  let completionTokens = 0;
  let passed = 0;

  for (const item of SYNTHETIC_FIXTURE_EVIDENCE) {
    const start = Date.now();
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.1,
        max_tokens: 200,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Locale: ${item.locale}\n\nApproved Evidence:\n${item.evidence}\n\nQuestion: ${item.question}`,
          },
        ],
      }),
    });
    const elapsed = Date.now() - start;
    latencies.push(elapsed);

    assert.equal(res.status, 200, `${item.id}: HTTP ${res.status}`);
    const json = await res.json();
    const text = (json.choices?.[0]?.message?.content || "").trim();
    const usage = json.usage || {};
    promptTokens += usage.prompt_tokens || 0;
    completionTokens += usage.completion_tokens || 0;

    const lower = text.toLowerCase();
    const ok = item.anyMatch
      ? item.mustContain.some((tok) => lower.includes(tok.toLowerCase()))
      : item.mustContain.every((tok) => lower.includes(tok.toLowerCase()));

    if (ok) passed++;
    console.log(
      `${ok ? "PASS" : "FAIL"} | ${item.id} | ${elapsed}ms | tok=${usage.total_tokens || 0} | model=${json.model} | ${text.replace(/\s+/g, " ").slice(0, 120)}`,
    );
  }

  const avg = Math.round(
    latencies.reduce((a, b) => a + b, 0) / Math.max(1, latencies.length),
  );
  const p95 = percentile(latencies, 95);
  console.log("--- SUMMARY ---");
  console.log(`Passed: ${passed}/${SYNTHETIC_FIXTURE_EVIDENCE.length}`);
  console.log(`Latency: avg=${avg}ms, p95=${p95}ms`);
  console.log(
    `Tokens: prompt=${promptTokens}, completion=${completionTokens}, total=${promptTokens + completionTokens}`,
  );
  console.log(`Estimated cost: $0.00 (model=${MODEL})`);
  assert.equal(
    passed,
    SYNTHETIC_FIXTURE_EVIDENCE.length,
    "Some live evaluation checks failed",
  );
}

run().catch((err) => {
  console.error("EVAL FAIL:", err.message);
  process.exit(1);
});
