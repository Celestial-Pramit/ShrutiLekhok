# ShrutiLekhok — Final Release Handoff

**Date:** 31 December 2026 (Asia/Dhaka)  
**Branch:** `feat/product-integration`  
**Deadline:** 31 December 2026, 18:00 Bangladesh time (12:00 UTC)  
**Production URL:** https://shrutilekhok.vercel.app  
**Linked Supabase Project:** `oxhibajzfxhhxgupwzpn` (`ShrutiLekhok` · production)  
**Linked Vercel Project:** `shrutilekhok` (`prj_zvdMg4HocqxxJUt923aeGqzbQN9T`)

## Completed Technical Work

1. **Git & CI Hygiene:** Tracked `feat/product-integration` in `.github/workflows/ci.yml`, committed Next.js auto-generated `AGENTS.md`, removed unused `components/shared/page-placeholder.tsx`.
2. **Visual PDF Policy Audit (`docs/FINAL_POLICY_AUDIT.md`):** Visually inspected all 8 scanned pages of the official Dhaka Education Board / Ministry of Education PDF (`20251222104111802906.pdf`). Verified all 12 Schedule 1 rows, all 9 Schedule 2 attachments, `§9(1)` extra time, `§10` assistive devices, `§11` seating, `§12` certificates, and `§14` 7-working-day grievance redressal. Flagged minor wording nuances (`braille` / screen reader phrase, `milestone` pp. 3–4, `documents` `§12(2)` scope). **Human review remains 0/40.**
3. **Hardened Manual Policy Approval Pack (`supabase/manual/`):** Replaced unsafe draft with `01_preflight_policy_v2.sql` (verified read-only on remote DB), `02_manifest_policy_v2.md`, transactional `20261231043000_approve_policy_v2.sql` (`FOR UPDATE` locks, exact `bd-2025-12-10-v2` + `faq_id IS NOT NULL` + 20-ID list, EN/BN parity, idempotent `coalesce`, in-tx assertions excluding the 2 standalone Schedule 1 rows), `03_post_verify_policy_v2.sql` (noting `search_policy` `LIMIT 5`), and `04_rollback_policy_v2.sql`.
4. **Database Integrity & Security Hardening:** Confirmed 18/18 migrations, 30 RLS tables, 57 auth RPCs, 1 anon RPC (`district_bands`), clean Git secret scan. Added `Strict-Transport-Security` and `no-store, private` headers for `/auth` and `/api/assistant` in `vercel.json`, plus safe `commitSha` reporting in `/api/health`.
5. **Assistant Grounding & Live DeepSeek QA:** Fixed Gemini post-model grounding parity (`validateGeneratedAnswer()` now runs in **both** DeepSeek and Gemini branches), tightened EN/BN section sub-clause matching (`§7(sub)`), and excluded `issue_date` from standalone numeric pool. Verified `332/332` unit tests (12 suites) and `7/7` live Token Harbor DeepSeek synthetic fixtures (`avg=1925ms`, `p95=2881ms`, `1313` tokens).
6. **Public E2E Smoke Suite (`tests/e2e/public-smoke.mjs`):** Verified `17/17` live production checks (7 public routes w/ landmarks, custom 404, `/api/health`, `/api/heatmap` 64 rows, anon `POST /api/assistant` → `401`, 6 protected routes gated w/ `private, no-store`).
7. **Documentation & Disclosures:** Rewrote `README.md`, upgraded live `/docs` (with judge demo access table, `npm ci`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, credits, and limitations), and synchronized `AI_DISCLOSURE.md`, `ASSISTANT_ARCHITECTURE.md`, `ASSISTANT_EVALUATION.md`, `SECURITY_AUDIT.md`, `TEST_RESULTS.md`, and `DEMO_SCENARIOS.md`.

## Remaining Human-Only Release Actions (Before 18:00 BST)

1. **Git SSL note on this Windows machine:** Push/fetch via `git -c http.sslBackend=schannel push origin feat/product-integration` (default OpenSSL bundle hit a local trust-anchor error; `schannel` uses the native Windows cert store securely).
2. **Optional Human Policy Sign-Off:** If Sifat or another authorized human reviewer completes the Bengali PDF review, fill `supabase/manual/02_manifest_policy_v2.md`, then run `20261231043000_approve_policy_v2.sql` and `03_post_verify_policy_v2.sql`. Otherwise leave **0/40** safely unpublished.
3. **Authenticated 5-Role Browser Walkthrough & QA Plan Archiving:** Sign in with the 5 private synthetic demo credentials (`sl-student`, `sl-student2`, `sl-scribe`, `sl-backup`, `sl-admin`), optionally archive the 4 unarchived QA plans (`QA Demo HSC 0130`, `QA UI HSC 0202`, `QA UI short session`, `QA replacement Feb 4`) through the UI, and verify the new synthetic scribe admin verification flow if a controlled test inbox is available.
4. **Production Deploy (`vercel --prod`):** Verify Vercel env var names (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `AI_ENABLED`, `AI_PROVIDER`, `AI_MODEL`, `TOKEN_HARBOR_BASE_URL`, `TOKEN_HARBOR_API_KEY`), deploy preview first, then promote the exact final release commit to production and confirm `/api/health` returns the exact `commitSha`.
5. **Merge & Tag:** After verifying preview + prod, integrate `feat/product-integration` → `dev` → `main` (no force-push) and create annotated tag `v1.0.0-spark2026`.
6. **Record & Upload Demo Video (≤3:00):** Follow `docs/FINAL_DEMO_SCRIPT.md`, upload publicly to YouTube or Google Drive (no access request), and insert the URL in `README.md` and `docs/FINAL_SUBMISSION.md`.
7. **Portal Submission:** Submit once via https://csspark.ieeecsseu.org/ with working demo passwords for `admin`, `student`, and `scribe`, exact final GitHub SHA, live URL, docs URL, and video URL before **18:00 BST**.
