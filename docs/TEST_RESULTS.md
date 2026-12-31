# Verification Record

**Latest release-candidate update:** 31 December 2026 (Asia/Dhaka) · Branch: `feat/product-integration` · Linked project: `oxhibajzfxhhxgupwzpn`

## Reproduce

```powershell
npx --no-install supabase migration list --remote
npx --no-install supabase db query --remote --read-only -f supabase/demo/catalog.sql
npx --no-install supabase db query --remote --read-only -f supabase/manual/01_preflight_policy_v2.sql
npm run lint
npm run typecheck
npm test
npm run test:integration
node --env-file=.env.local tests/integration/eval-assistant-live.mjs
npm run build
node tests/e2e/public-smoke.mjs https://shrutilekhok.vercel.app
```

## Release-Candidate Verification Results (31 Dec 2026)

| Check | Result | Evidence |
|---|---|---|
| `supabase migration list --remote` | **PASS** | **18/18** migrations (`20261230190000`–`20261230191700`) match local and remote. |
| `supabase/demo/catalog.sql` (read-only) | **PASS** | **30** RLS tables (`missing_rls = {}`), **3** private views, **57** authenticated RPCs, **1** anon RPC (`district_bands`), `editable = {display_name}`, `exposed_helpers = {}`, `unexpected_paths = {}`, `unexpected_relations = {}`, **64** districts, **40** FAQ rows (**0** reviewed), **5** fixture accounts. |
| `supabase/manual/01_preflight_policy_v2.sql` (read-only) | **PASS** | Confirmed **20 EN + 20 BN** `bd-2025-12-10-v2` FAQ rows (`faq_id IS NOT NULL`, 0 approved) plus **2** standalone `Schedule 1, p. 6` non-FAQ rows (`faq_id IS NULL`, 0 approved). |
| `npm run lint` | **PASS** | 0 errors, 0 warnings. |
| `npm run typecheck` | **PASS** | Clean `tsc --noEmit` across generated `lib/supabase/database.types.ts` (all 57 RPCs). |
| `npm test` | **PASS** | **332/332** passed across **12** suites (includes new Gemini grounding parity, section sub-clause, and `issue_date` digit-leakage regressions). |
| `npm run test:integration` | **PASS** | Auth HTTP 200, `district_bands` 64 rows, anon `profiles` HTTP 401, anon `reveal_contact` HTTP 401. |
| `eval-assistant-live.mjs` (Token Harbor DeepSeek) | **PASS** | **7/7** synthetic fixtures, `deepseek-v4.1-flash:free` (returned `deepseek-v4.1-flash`), `avg = 1925ms`, `p95 = 2881ms`, `1313` total tokens (`1038` prompt / `275` completion). Cost unverified. |
| `npm run build` | **PASS** | Next.js 16.5.3 Turbopack, **23/23** generated routes. |
| `tests/e2e/public-smoke.mjs` (live prod) | **PASS** | **17/17** checks passed on `https://shrutilekhok.vercel.app` (7 public routes w/ skip link, `#main-content`, `h1`; custom 404; `/api/health`; `/api/heatmap` 64 rows; anon `POST /api/assistant` `401` + `no-store, private`; 6 protected routes gated with `private, no-store`). |
| Live Browser UI & A11y Audit (`1440×900` & `390×844`) | **PASS (3 mobile fixes applied)** | 0 console errors, 0 hydration warnings, 0 broken assets, custom 404 & `/student` redirect verified, `/policy` PDF link + `বাংলা` toggle verified, `/heatmap` 64 rows + table + filters verified. Fixed 3 mobile issues found on `390×844`: `/docs` `<pre>` 86px horizontal overflow (`min-w-0` on `Card` + wrapped `<pre>`), `/` hero mosaic text contrast (mobile scrim), and `/auth/sign-up` `<select>` caret wrapping (`appearance-none` + positioned `ChevronDown`). |
| Git secret scan | **PASS** | 0 tracked `.env`/credential files, 0 `sb_secret_`, 0 `AIzaSy`, 0 real `thk_` values. |

## Earlier Verified Baseline (Retained for History)

- `check.sql`, `audit.sql`, and two-session PostgreSQL 17 `btree_gist` booking race experiment passed on the original clean synthetic fixture prior to QA UI plan additions (`feat/db-foundation`).
- Pramit's prior browser QA verified student/scribe/messaging/timeline/impact-card workflows across `feat/pramit-portal-fixes` (`1420b65`).

## Pending / Not Executed in This Environment

- Authenticated 5-role Playwright UI mutation suite (requires private synthetic demo passwords supplied at runtime via env vars).
- Admin verification journey for a newly registered synthetic scribe (`NEEDS_MORE_INFO` → resubmit → `VERIFIED`) requires controlled email verification inbox or test environment.
- Human visual sign-off on the **40** FAQ entries remains **0/40** (AI visual PDF scan comparison recorded in `docs/FINAL_POLICY_AUDIT.md`).
- Production redeploy of the new `feat/product-integration` commits awaits explicit release authorization (`vercel --prod`).


## Latest Verification Snapshot (`feat/judge-ready-finalization`)
- `npm run lint` — PASS (0 errors)
- `npm run typecheck` — PASS (0 errors)
- `npm test` — PASS (**388/388** across **24** suites, including `tests/unit/heatmap.test.ts` and `tests/unit/notifications.test.ts`)
- `npm run build` — PASS (**28/28** pages)
- **Migrations:** `001`–`021` deployed in Supabase; **Migration `022`** (`20261231150000_notifications_and_read_state.sql`) verified statically and awaiting isolated PostgreSQL test + `supabase db push`.
- **Policy human review:** Honestly **0/40** (`bd-2025-12-10-v2` draft reference).
