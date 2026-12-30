# Verification record

31 December 2026, Asia/Dhaka. Linked project oxhibajzfxhhxgupwzpn. All 18 local and remote migration versions matched. Public TypeScript generation matched lib/supabase/database.types.ts without edits.

## Reproduce on a clean synthetic fixture

Run from the repository root with the owner CLI. Check the target before executing. The two DO blocks require the original five accounts, nominations and dates. They deliberately roll back their business changes. Sequence values may advance. Real sign-ins and read RPCs may update Auth metadata and rate counters.

```powershell
npx supabase migration list --remote
npx supabase db query --remote --read-only -f supabase/demo/catalog.sql
npx supabase db query --remote -f supabase/demo/check.sql
npx supabase db query --remote -f supabase/demo/audit.sql
npm run lint
npm run typecheck
npm test
npm run build
```

| Evidence | Observed result |
|---|---|
| catalog.sql | 30 RLS tables, three private views, 57 authenticated calls, one anonymous bands RPC, display_name only, no exposed helpers or unexpected paths. Five fixture accounts, 64 districts, 40 FAQ rows and zero human approvals. |
| check.sql | Passed. Pre-confirmation phone filter, retry identity, early contact denial, both acceptances and confirmations, block and unblock, submission, missed milestone, pending accommodation, rejected primary and approved backup, decision history, required tasks, 8/8 readiness and reopening, report resolution, restriction and rollback. |
| audit.sql | Passed. Anonymous and authenticated role checks, second student and scribe isolation, admin and audit denial, foreign assistant, invitation and message denial, withdrawn consent, sixth opt-in throttled, verification loss and small-cohort suppression. |
| audit.sql business cases | Passed. Every active numeric ceiling at its maximum, SSC over limit and primary unknown, duplicate help retry, invalid replacement rollback, premature readiness denied, extra-time edit, Dhaka date minus seven, milestone reset, unchanged decision, required recheck and renewed slots, expiry, successful replacement retry and cancellation. |
| Content | All 40 remote questions, answers, sections and page numbers matched saved v2. Unreviewed SSC search returned an empty array. |
| Database branch | Lint, typecheck, 8 unit tests and production build passed. |
| Temporary merge with backend e8acba8 | 36 unit tests and typecheck passed. Node 24 ran node --env-file=.env.local tests/integration/demo-rpcs.mjs from the merged source using existing private fixture credentials. All 29 RPC calls passed including five logins, anonymous bands and denial cases. No merge was published. UI branch inspected at 02f41d7. |

## Two-session booking experiment

Passed on disposable PostgreSQL 17 with btree_gist, migrations 001–017 and minimal Auth schema. Migration 018 only changes FAQ content and retrieval. Use a disposable copy because this experiment commits. Seed the five roles and run seed.sql. Move the HSC session back one day to overlap SSC. Invite the same primary writer to HSC and accept both invitations as that writer. Set each connection's subject to its own student. In A begin and confirm SSC without committing. In B issue the HSC confirmation. Observe A in pg_blocking_pids for B, then commit A. B returned “Recheck eligibility, schedule and consent”. One distinct association held active slots. Discard the copy.

The SQL tests use owner fixture setup and simulated JWT subjects, with explicit client role changes in audit.sql. They do not replace real HTTP tests. No exhaustive race matrix, hosted load or latency measurements, full UI journey, accessibility certification, backup restore drill, real authority integration or live model quality evaluation was performed.

## Backend integration verification (users/scoobydoosifat, post-08de5b0)

| Check | Observed result |
|---|---|
| `npm run lint` | Passed (0 errors, 0 warnings). |
| `npm run typecheck` | Passed against generated `lib/supabase/database.types.ts` (all 57 RPCs). |
| `npm test` | **103/103** passed across 8 suites (`errors`, `foundation-config`, `validation`, `coordination-validation`, `policy-corrections`, `assistant-scope` [58 cases], `assistant-request` [7 cases], `assistant-regression` [9 cases]). |
| `npm run test:integration` | Passed (Auth HTTP 200, `district_bands` 64 rows, anon `profiles` HTTP 401, anon `reveal_contact` HTTP 401). |
| `tests/integration/demo-rpcs.mjs` | Passed (**29 RPC calls**, five authenticated profiles, and anonymous access). |
| `npm run build` | Passed (Next.js 16.5.3 Turbopack, 22/22 routes). |
| New regression checks | FAQ v2 (`bd-2025-12-10-v2`, 20 BN + 20 EN unreviewed topics, page 6 form ref), Bangla academic `WITHIN` reply, UTF-8 multibyte 4096-byte body limit (`HTTP 413`), malformed JSON (`HTTP 422`), pre-model PII guard (email/phone/NID/token), `OUT_OF_SCOPE` zero-DB refusal (`SSC math chapter 2 bujhao`), empty `search_policy` `SAFE_ABSTENTION`, and inaccessible plan localized refusal. |
