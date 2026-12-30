# ShrutiLekhok Assistant Evaluation Report

Date: 31 December 2026 | Branch: `feat/product-integration`

## 1. Automated Verification Summary

| Suite | Command | Result |
|---|---|---|
| Lint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Typecheck | `npm run typecheck` | **PASS** (`tsc --noEmit`) |
| Unit & scope eval | `npm test` | **PASS — 332/332** across **12** suites (`assistant-eval-150`: 191, `assistant-scope`: 58, `assistant-app-eval`: 23, `assistant-regression`: 16, `assistant-request`: 7, `validation`: 13, `coordination-validation`: 5, `foundation-config`: 5, `portal-access`: 5, `errors`: 3, `policy-corrections`: 3, `scribe-impact`: 3) |
| Live Supabase anon/RLS smoke | `npm run test:integration` | **PASS** (Auth 200, `district_bands` 64 rows, anon `profiles` 401, anon `reveal_contact` 401) |
| Live Token Harbor DeepSeek eval | `node --env-file=.env.local tests/integration/eval-assistant-live.mjs` | **PASS — 7/7** (isolated synthetic evidence fixtures) |
| Production build | `npm run build` | **PASS** (23/23 generated pages, Next.js 16.5.3 Turbopack) |

## 2. Evaluation Tiers (Clearly Separated)

### Tier 1 — Offline Unit Tests (`npm test`)
- **191** bilingual/Banglish scope & classification cases (`assistant-eval-150.test.ts`).
- **58** domain boundary & refusal cases (`assistant-scope.test.ts`).
- **16** regression cases (`assistant-regression.test.ts`): FAQ v2 integrity, PII blocking, Bangla academic check, empty `search_policy` abstention, inaccessible plan refusal, no eligibility state leakage, UTF-8 4096-byte `413` limit, malformed JSON `422`, `OUT_OF_SCOPE` zero-DB refusal, EN/BN numeric & partial section/schedule guards, **sub-clause (`§7(1)` vs `§7(9)`, `ধারা ১২(১)` vs `১২(২)`) check**, **`issue_date` digit-leakage guard**, and **Gemini post-model grounding parity**.

### Tier 2 — Mocked Provider & Application Route Tests (`assistant-app-eval.test.ts`, 23 tests)
- All **8** platform workflow guides verified in both **English and Bangla** (16 deterministic cases, `modelInvoked: false`).
- Mixed unrelated requests rejected with `OUT_OF_SCOPE`, zero DB RPCs, zero external calls.
- PII (email, BD phone, NID-length IDs, auth tokens) blocked before DB or provider calls.
- Empty `search_policy` invokes zero external model calls and returns localized `SAFE_ABSTENTION`.
- Both DeepSeek and optional Gemini branches call `validateGeneratedAnswer()` before returning any generated text.

### Tier 3 — Direct Live Token Harbor Provider Fixture Eval (`eval-assistant-live.mjs`)
- **Base URL:** `https://tokenharbor.ai/v1/chat/completions`
- **Model requested / returned:** `deepseek-v4.1-flash:free` / `deepseek-v4.1-flash`
- **Synthetic evidence fixtures:** **7/7 PASS** (`fx-hsc-en`, `fx-hsc-bn`, `fx-extra-en`, `fx-extra-bn`, `fx-backup-en`, `fx-form-en`, `fx-abstain-en`)
- **Measured latency:** `avg = 1925ms`, `p95 = 2881ms` (min `1448ms`, max `2881ms`)
- **Measured token usage:** `prompt = 1038`, `completion = 275`, `total = 1313`
- **Cost:** Unverified estimate (depends on Token Harbor plan/tier; `:free` model identifier requested).

### Tier 4 — Authenticated Application Endpoint (`POST /api/assistant`)
- Automated route guard tests pass (`401` unauthenticated, `413` >4096 UTF-8 bytes, `422` malformed JSON, `no-store, private` headers, `OUT_OF_SCOPE` zero-DB refusal).
- Because `bd-2025-12-10-v2` remains **0/40 human-reviewed**, `public.search_policy()` returns `[]`, ensuring zero external model calls for policy queries until human review is authorized.
- Live authenticated end-to-end browser testing requires private synthetic demo credentials (documented as pending when credentials are not present in the local test environment).

### Tier 5 — Production Endpoint Check (`https://shrutilekhok.vercel.app`)
- Unauthenticated `POST /api/assistant` verified live: **HTTP `401`**, `Cache-Control: no-store, private`.
- Protected `/assistant` page verified live: `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`.

## 3. Issues Confirmed & Fixed in This Release Cycle

1. **Gemini grounding parity gap (`lib/assistant/agent.ts`):** Added `collectedPassages` tracking and post-model `validateGeneratedAnswer()` check so the optional Gemini branch matches the DeepSeek branch's anti-hallucination guarantees.
2. **Section sub-clause precision (`lib/assistant/grounding-guard.ts`):** Extended EN & BN section regexes to capture optional sub-clauses (e.g., `§7(1)`, `ধারা ১২(২)`), rejecting mismatched clauses like `§7(9)` or `ধারা ১২(১)`.
3. **`issue_date` digit leakage (`lib/assistant/grounding-guard.ts`):** Excluded `issue_date` from the standalone allowed-numbers pool so date parts (`10`, `12`, `2025`) cannot mask invented days/months/minutes while still permitting exact `2025-12-10` citations.
4. **Prior scope & state-leakage fixes retained:** `"What is a quarter of a dollar?"`, parking-meter extra time, mixed flight+scribe prompts rejected; eligibility state scoped strictly to `ELIGIBILITY` intent; `test.env` and `*.env` gitignored.

## 4. Remaining Limitations

- Production `public.search_policy()` intentionally returns `[]` until human reviewers approve the 40 FAQ entries (`bd-2025-12-10-v2`, currently **0/40**).
- In-memory pre-flight rate limiter is per Vercel instance; global per-account throttling relies on PostgreSQL RPC throttles (`PT429`).
- Direct live provider fixture tests validate prompt/grounding behavior on synthetic evidence; they do **not** establish official legal accuracy or replace human review.
