# ShrutiLekhok Assistant Evaluation Report

Date: 31 December 2026 | Branch: `users/scoobydoosifat`

## 1. Automated Verification Summary
| Suite | Command | Result |
|---|---|---|
| Lint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Typecheck | `npm run typecheck` | **PASS** |
| Unit & scope eval | `npm test` | **PASS — 296/296** across 9 suites (including **191** cases in `assistant-eval-150.test.ts` + **58** in `assistant-scope.test.ts` + **11** in `assistant-regression.test.ts`) |
| Live Supabase anon/RLS smoke | `npm run test:integration` | **PASS** (Auth 200, `district_bands` 64 rows, anon `profiles` 401, anon `reveal_contact` 401) |
| Live Token Harbor DeepSeek eval | `npm run test:assistant:live` | **PASS — 8/8** (isolated synthetic evidence fixtures) |
| Production build | `npm run build` | **PASS** (22/22 routes) |

## 2. Provider-Level vs Application-Level Separation

### A. Provider-Level Live Token Harbor Test (`npm run test:assistant:live`)
- **Base URL:** `https://tokenharbor.ai/v1/chat/completions`
- **Model requested / returned:** `deepseek-v4.1-flash:free` / `deepseek-v4.1-flash`
- **Real model invocations:** `7` synthetic-evidence fixture cases *(mixed requests are rejected at the application scope gate and removed from provider-level policy fixtures)*
- **Latency (prior 8-case run):** `avg = 1710ms`, `p95 = 1917ms`
- **Token usage (prior 8-case run):** `prompt = 1177`, `completion = 308`, `total = 1485`
- **Cost:** Unverified estimate (depends on Token Harbor plan/tier; `:free` suffix requested).

### B. Application-Level Verification (`POST /api/assistant`)
- Covered by `tests/unit/assistant-app-eval.test.ts` and `tests/unit/assistant-regression.test.ts`:
  - All 8 platform guides verified in both **English and Bangla** (16 deterministic cases, `modelInvoked: false`).
  - Mixed unrelated requests (`"How do I invite a scribe and book a flight?"`) rejected with `OUT_OF_SCOPE`, zero DB RPCs, zero external calls.
  - PII containing email/phone/NID/token blocked before DB or provider calls.
  - Empty `search_policy` invokes zero external model calls and returns localized `SAFE_ABSTENTION`.
  - Final response validator (`lib/assistant/grounding-guard.ts`) rejects invented URLs and fabricated `§N` / `Schedule N` references.

### Sample Live Outputs
- **`fx-hsc-en` (1917 ms, 164 tok):** *"For HSC candidates, the maximum scribe educational qualification is Class 10. Formal approvals are made by the examination authorities."*
- **`fx-hsc-bn` (1671 ms, 234 tok):** *"প্রদত্ত অনুমোদিত তথ্য অনুযায়ী, এইচএসসি পরীক্ষার্থীদের জন্য শ্রুতিলেখকের সর্বোচ্চ শিক্ষাগত যোগ্যতা দশম শ্রেণি।"*
- **`fx-extra-en` (1546 ms, 187 tok):** *"For a 60-minute exam, the additional time is one-quarter of the exam duration — 15 minutes per hour — with a minimum of 10 minutes."*
- **`fx-abstain-en` (1778 ms, 150 tok):** *"The Approved Evidence does not contain any approved regional notice for next month, so the exact submission deadline..."*
- **`fx-mixed-en` (1602 ms, 161 tok):** *"For SSC candidates, the maximum scribe qualification is Class 8. I cannot solve math or unrelated tasks."*

## 3. Confirmed Issues Fixed in This Cycle
1. `"What is a quarter of a dollar?"` → now **`OUT_OF_SCOPE`** (removed bare `quarter` rule).
2. `"How do I get extra time on my parking meter?"` → now **`OUT_OF_SCOPE`** (added domain/unrelated guards).
3. `"How do I invite a scribe and book a flight?"` → now **`OUT_OF_SCOPE`** (mixed unrelated request rejected).
4. **Eligibility state leakage:** frontend sends `candidateLevel`/`scribeEducationLevel` only on explicit eligibility clicks and resets them on **Clear**; backend requires `scope.intent === "ELIGIBILITY"`.
5. **Security catch:** Added `test.env` and `*.env` to `.gitignore` so the local Token Harbor key can never be committed.

## 4. Remaining Limitations
- Production `search_policy` intentionally returns `[]` until human reviewers approve the 40 FAQ entries (`bd-2025-12-10-v2`, currently **0/40**).
- In-memory pre-flight rate limiter is per Vercel instance; global per-account enforcement relies on PostgreSQL RPC throttles (`PT429`).
- No production Vercel redeploy was performed in this cycle (held for coordinated final release).
