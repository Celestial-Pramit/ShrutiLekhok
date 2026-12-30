# ShrutiLekhok — Final Portal Submission Copy

> Copy into https://csspark.ieeecsseu.org/ **only after** team-leader review, final production deployment, video upload, and adding working isolated demo passwords in the portal form.

---

- **Project Title:** ShrutiLekhok
- **Slogan:** Every Voice Deserves to Be Written.
- **Hackathon:** SEU CS SPARK 2026
- **Selected Domain:** Domain B
- **SDG & Target:** SDG 10 — Reduced Inequalities · Target 10.2
- **Live Application URL:** https://shrutilekhok.vercel.app
- **Public Documentation URL:** https://shrutilekhok.vercel.app/docs
- **GitHub Repository URL:** https://github.com/Celestial-Pramit/ShrutiLekhok
- **Submission Commit SHA:** *(Fill exact merged `main` commit SHA after release push)*
- **Demo Video URL (≤3:00, public):** *(Fill YouTube / Google Drive link after upload)*

## Problem Statement
In Bangladesh, students with visual impairments, permanent disabilities, or sudden writing-preventing injuries often rely on informal searches to arrange examination scribes. Qualification ceilings vary by exam level, timelines are tight, double-bookings occur easily, and premature sharing of phone numbers puts candidates and volunteers at privacy risk.

## Solution Summary
ShrutiLekhok is a policy-aware, privacy-first scribe coordination and exam preparation workspace. Candidates create exam plans, discover platform-verified scribes matching official Schedule 1 ceilings, send private Primary and optional Backup invitations, confirm conflict-free arrangements, message privately with consent-based WhatsApp reveal, and track student-managed checklists and student-reported authority decisions. A domain-restricted bilingual (Bangla/English/Banglish) assistant explains rules with strict citation checks, and a public 64-district heatmap visualizes privacy-suppressed illustrative availability bands.

## Intended Users
1. Eligible examination candidates (Classes 6–9, SSC, HSC, Honours, Master's) and their guardians.
2. Verified volunteer scribes coordinating exam availability.
3. Platform administrators handling scribe verification and moderation queues (separate from official examination authorities).

## Key Innovation
- **Policy-enforced matching + `btree_gist` conflict prevention:** Automated ceiling validation (`PRIMARY` teacher exceptions routed to manual guidance) and transactional PostgreSQL exclusion constraints preventing scribe double-bookings.
- **Independent primary/backup decision history:** Separate student-reported authority decisions per nominee with replacement workflows.
- **Zero-trust privacy & consent reveal:** Private schema isolation, pair-scoped messaging, consent-gated contact reveal, and small-cohort suppressed district bands.
- **Strictly grounded bilingual assistant:** Pre-model scope/PII guards, zero-cost refusals, human-review gate (`0/40` currently unpublished), and unified post-model validation across both DeepSeek and Gemini branches rejecting invented URLs, sub-clauses, and EN/BN numbers.

## Technology Stack
- **Frontend:** Next.js 16.5.3 (App Router, Turbopack), React 19, TypeScript 5.9, Tailwind CSS v4, Lucide React, Google Fonts (`Inter`, `Plus Jakarta Sans`, `Noto Sans Bengali`).
- **Backend / DB:** Supabase Auth, PostgreSQL with RLS (30/30 tables), `private` schema isolation, 57 `SECURITY DEFINER` RPCs, `btree_gist` exclusion constraints, `@supabase/ssr`.
- **Forms / Validation:** React Hook Form, `@hookform/resolvers`, Zod.
- **AI Assistant (server-only, optional):** DeepSeek via Token Harbor (`deepseek-v4.1-flash:free`) and optional Google Gemini via Vercel AI SDK (`ai`, `@ai-sdk/google`) — no automatic cross-provider failover; disabled by default (`AI_ENABLED=false`).
- **Hosting & QA:** Vercel, GitHub Actions, ESLint, Vitest (332 tests / 12 suites), Supabase CLI, Node smoke tests.

## AI Usage Disclosure
- **Development assistants:** OpenAI Codex and Google Antigravity assisted with scaffolding, SQL/RLS design, typed RPCs, assistant guardrails, visual PDF scan comparison, automated tests, UI polish, and documentation.
- **Runtime AI:** Optional server-only DeepSeek (Token Harbor) and optional Google Gemini, strictly gated behind human-reviewed `search_policy` evidence (`0/40` currently approved → safe abstention with zero external policy generation calls).

## Demo Access Information
*(Enter the isolated synthetic passwords directly in the portal submission form — never commit passwords to Git.)*
- **Student:** `sl-student@example.com`
- **Student 2 (isolation/discovery):** `sl-student2@example.com`
- **Scribe (primary):** `sl-scribe@example.com`
- **Scribe (backup):** `sl-backup@example.com`
- **Administrator:** `sl-admin@example.com`

## Known Limitations
- Human policy review of the 40 bilingual FAQs (`bd-2025-12-10-v2`) remains **0/40** pending authorized human sign-off (`search_policy()` safely returns `[]`).
- No official government/board API integration; Schedule 2 must be completed and submitted outside ShrutiLekhok, and authority decisions are student-reported.
- All demo accounts, plans, impact badges, and heatmap bands use synthetic/illustrative data.
- In-memory API rate limiter is per Vercel instance (global throttling uses PostgreSQL `PT429`).
- Authenticated 5-role Playwright UI mutation automation requires private demo passwords supplied at runtime.
