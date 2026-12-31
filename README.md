# ShrutiLekhok

**Every Voice Deserves to Be Written.**

> **SEU CS SPARK 2026** · **Domain B** · **SDG 10 — Reduced Inequalities (Target 10.2)**  
> **Live App:** https://shrutilekhok.vercel.app · **Public Docs:** https://shrutilekhok.vercel.app/docs · **Repository:** https://github.com/Celestial-Pramit/ShrutiLekhok  
> **Demo Video:** [Watch on YouTube (See how it works)](https://youtu.be/9q7JlPYhtys?si=gCGWI77x0QHQMUos) · [Demo Script](docs/FINAL_DEMO_SCRIPT.md)

ShrutiLekhok is a policy-aware scribe coordination and examination preparation workspace built for public and class examinations in Bangladesh. It helps eligible candidates privately discover qualified scribes, coordinate primary and optional backup arrangements without exposing personal contact details prematurely, track preparation milestones, and understand official rules through a strictly grounded bilingual (Bangla/English) assistant and a privacy-preserving 64-district heatmap.

**ShrutiLekhok is strictly a coordination tool.** It never generates, pre-fills, stores completed copies of, or submits the official Schedule 2 application form, and never approves scribes on behalf of examination authorities.

---

## Problem Statement & Intended Users

Students with visual impairments, permanent disabilities, or sudden writing-preventing injuries in Bangladesh often search informally for scribes before high-stakes examinations (Classes 6–9, SSC, HSC, Honours, Master's). Qualification ceilings differ by exam level, timelines are tight, double-bookings occur easily, and premature contact sharing raises privacy risks.

- **Students / Candidates:** Plan exams, discover policy-eligible scribes, send private invitations, confirm arrangements, track preparation checklists, and record student-reported authority decisions.
- **Volunteer Scribes:** Maintain education/district profiles and availability windows, accept or decline invitations safely, communicate privately, and view self-reported impact cards.
- **Platform Administrators:** Verify scribe profiles (`PENDING` / `NEEDS_MORE_INFO` / `VERIFIED`), review moderation reports, and inspect audit history (isolated from official government approval).

---

## Key Features

- **Policy-Enforced Scribe Discovery:** Checks verified status, district, availability windows (including extra exam time), and **Schedule 1** educational ceilings automatically (`PRIMARY` teacher exceptions route to manual authority guidance).
- **Conflict-Free Booking (`btree_gist`):** Transactional PostgreSQL exclusion constraints prevent scribe double-bookings across overlapping sessions.
- **Primary + Optional Backup Workflow:** Independent invitation, acceptance, student confirmation, replacement, and **Student-reported** authority decision histories per scribe.
- **Consent-Based Contact Reveal:** In-app messaging stays isolated to the pair; WhatsApp contact reveal unlocks only after mutual confirmation and active consent (with block/unblock and report controls).
- **Automatic Agreement Checkpoint Timeline:** Live DB-driven milestone tracking (6 Student checkpoints, 5 Scribe checkpoints) across active exam plans and scribe invitation cards — replacing manual checklists.
- **In-App Notifications & Unread Indicators:** Real database-backed notification bell with unread counts, mark-as-read controls, and per-card unread badges on active Scribe invitations and Student nominated scribe cards.
- **Universal Bilingual Experience (`EN | বাংলা`):** Single header language toggle across all pages and roles with humanized Bangla and English translations, `Plus Jakarta Sans` + `Noto Sans Bengali` typography, and a top-right **Documentation** button everywhere.
- **Grounded Bilingual Assistant (`/assistant`):** Domain-restricted Bangla/English/Banglish helper with zero-cost refusals, PII blocking, deterministic platform guides, optional DeepSeek (Token Harbor) or Gemini generation, unified post-model citation/number grounding validation, and clean plain-text responses.
- **Interactive 64-District Heatmap (`/heatmap`):** Local geoBoundaries ADM2 GeoJSON rendered with Leaflet & Recharts (zero external map tiles), 3 map modes (Shortage, Student Demand, Scribe Availability), privacy-safe bands with small-cohort suppression, collapsible 64-district accessible table, and an interactive hero preview map.
- **Scribe Impact Card:** Voluntary PNG export showing only self-reported aggregate contribution counts/badges — zero student names, exam dates, or contact details.

---

## User Journeys

1. **Student:** Sign in → create exam plan & confirm sessions → discover eligible scribes → invite primary + optional backup → wait for acceptance → confirm pair → reveal consented contact / message → record submission, milestones, checklists & authority decisions → update outcome.
2. **Scribe:** Sign in → update profile & availability → accept/decline private invitations → coordinate in private thread (block/report supported) → review confirmed commitments → view/export aggregate impact card.
3. **Administrator:** Sign in → review pending scribe verification requests (`NEEDS_MORE_INFO` / `VERIFIED`) → resolve synthetic moderation reports → inspect immutable audit events.

---

## Architecture

```mermaid
flowchart TB
  Browser["Next.js 16 App Router UI (EN/BN, Tailwind v4)"]
  Proxy["proxy.ts + Session Guards + Security Headers"]
  API["Route Handlers (/api/health, /api/heatmap, /api/assistant)"]
  Actions["Typed Server Actions (app/actions/*)"]
  Scope["Assistant Guardrails (scope.ts -> privacy.ts -> grounding-guard.ts)"]
  LLM["Optional Server-Only AI (DeepSeek via Token Harbor / Gemini)"]
  DB["Supabase PostgreSQL (private schema, RLS, 57 public RPCs, btree_gist)"]

  Browser --> Proxy
  Proxy --> API
  Proxy --> Actions
  Actions --> DB
  API --> DB
  API --> Scope
  Scope -->|"Approved human-reviewed evidence only"| LLM
  Scope -->|"Deterministic / Refusal (0 LLM calls)"| API
```

### Database Summary
- **22** sequential SQL migrations (`20261230190000_identity.sql`–`20261231150000_notifications_and_read_state.sql`) deployed to `oxhibajzfxhhxgupwzpn` (Mumbai `ap-south-1`, matching Vercel `bom1`).
- **30+** tables in `private` / `public`, **all with RLS enabled** (`missing_rls = {}`).
- **3** internal views (`conversation_participants`, `invitation_summary`, `session_ranges`).
- **Authenticated `SECURITY DEFINER` RPCs** with pinned empty `search_path`, **1** anonymous RPC (`district_bands`), and **0** exposed private helpers.
- Direct authenticated table editability restricted strictly to `profiles.display_name`.

### Authentication & Privacy Model
- Supabase Auth with `@supabase/ssr` cookies and `/auth/callback` verification.
- Private domain tables sit inside the `private` schema with no direct client table access.
- Emails, BD phone numbers, NID-length IDs, and auth tokens are blocked before any external AI call.
- Unauthenticated `POST /api/assistant` returns `HTTP 401` with `Cache-Control: no-store, private`.
- Synthetic demo data is isolated from real minors, real identities, and medical documents.

---

## Assistant Architecture & Limitations

- Pipeline: `POST /api/assistant` (4096-byte UTF-8 cap, sliding-window limiter, Zod) → **12 allowlisted intents** (`scope.ts`) → PII guard (`privacy.ts`) → session-scoped RPC evidence → optional LLM → unified `validateGeneratedAnswer()` check (URLs, `§N(sub)`, `Schedule N`, EN/BN numbers) → server-attached citations.
- Providers (**no automatic cross-provider failover**): `AI_PROVIDER=deepseek` via Token Harbor (`deepseek-v4.1-flash:free`) and optional `AI_PROVIDER=gemini` (`gemini-2.5-flash`) via Vercel AI SDK.
- **Knowledge-base status:** `bd-2025-12-10-v2` contains **20 EN + 20 BN** topics with **0/40 human approvals**. `public.search_policy()` intentionally returns `[]` until authorized human reviewers execute the hardened manual approval script in `supabase/manual/`.
- Direct live Token Harbor fixture eval (`eval-assistant-live.mjs`): **7/7 PASS**, `avg=1925ms`, `p95=2881ms`, `1313` total tokens (cost unverified — depends on Token Harbor tier).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend & Runtime | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5.9, Node.js ≥20.9.0 |
| Styling & Typography | Tailwind CSS v4, Lucide React, `Plus Jakarta Sans`, `Noto Sans Bengali`, `Inter` (`next/font/google`) |
| Mapping & Charts | Leaflet, React Leaflet, Recharts, local geoBoundaries ADM2 GeoJSON (`public/maps/bangladesh-adm2.geojson`) |
| Forms & Validation | React Hook Form, `@hookform/resolvers`, Zod |
| Database & Auth | Supabase Auth, PostgreSQL, `btree_gist`, `@supabase/ssr`, `@supabase/supabase-js`, Supabase CLI |
| AI Assistant | DeepSeek via Token Harbor (`https://tokenharbor.ai/v1`), optional Google Gemini via Vercel AI SDK (`ai`, `@ai-sdk/google`) |
| Testing & CI | ESLint, Vitest (391 tests / 25 suites), Node E2E smoke tests (17 checks), GitHub Actions |
| Hosting | Vercel (`bom1` region, HTTPS, security & cache headers in `vercel.json`) |

---

## Local Setup

### Prerequisites
- Node.js `>=20.9.0` (CI runs Node 22)
- npm (install with `npm ci` using the committed `package-lock.json`)
- A configured Supabase project (with migrations `001`–`022` applied)

### Environment Variables (`.env.example`)
Copy `.env.example` to `.env.local` and supply your own values (**never commit `.env.local` or `test.env`**):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Server-only (optional)
AI_ENABLED=false
AI_PROVIDER=deepseek
AI_MODEL=deepseek-v4.1-flash:free
TOKEN_HARBOR_BASE_URL=https://tokenharbor.ai/v1
TOKEN_HARBOR_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
```

### Commands

```bash
npm ci                                            # Install exact lockfile dependencies
npm run dev                                       # Start local dev server
npm run lint                                      # ESLint check
npm run typecheck                                 # TypeScript strict check
npm test                                          # Unit & scope evaluation suite (391 tests / 25 suites)
npm run test:integration                          # Live Supabase anon/RLS smoke test
node tests/e2e/public-smoke.mjs http://127.0.0.1:3000  # Public route & header smoke check (17 checks)
npm run build                                     # Production build (28 generated routes)
```

For Supabase setup, migrations, restricted admin provisioning, and backup/recovery procedures, see [DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) and [DEPLOYMENT_CHECKLIST.md](docs/DEPLOYMENT_CHECKLIST.md).

---

## Judge Demo Access

Five isolated, adult-controlled synthetic demo accounts exist for evaluation (`STUDENT`, `STUDENT2`, `SCRIBE`, `BACKUP`, `ADMIN`).  
Passwords are **intentionally never committed to Git**. Functional judging credentials are distributed through the **SEU CS SPARK 2026 submission portal** and documented at runtime on [/docs](https://shrutilekhok.vercel.app/docs).

> **Important:** Do not enter real personal details, real phone numbers, NID numbers, or medical certificates into demo accounts.

---

## Official Policy Sources & Asset Credits

- **Controlling Policy PDF:** [Ministry of Education — Public and Class Examination Scribe Service Policy 2025 (forwarded by Dhaka Education Board, 22 Dec 2025)](https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf) (8 scanned pages; Schedule 1 p. 6; Schedule 2 pp. 6–8; 9 attachments p. 8).
- **District Boundaries & Names:** [geoBoundaries BGD ADM2](https://www.geoboundaries.org/) (simplified local GeoJSON stored under `public/maps/bangladesh-adm2.geojson`) and [Bangladesh National District Directory](https://bangladesh.gov.bd/views/district-list/) (64 districts; heatmap bands are synthetic/illustrative).
- **Fonts & Icons:** Google Fonts (`Plus Jakarta Sans`, `Noto Sans Bengali`, `Inter`) and Lucide React.
- **No external government APIs or third-party map tiles** are connected.

---

## Generative AI Disclosure

- **Coding assistants:** OpenAI Codex and Google Antigravity assisted with scaffolding, SQL/RLS design, typed RPC integration, assistant scope/privacy/grounding guards, bilingual FAQ scan comparison, automated tests, UI refinements, and documentation.
- **Runtime AI:** Optional server-only DeepSeek (Token Harbor) and optional Google Gemini (Vercel AI SDK), disabled by default (`AI_ENABLED=false`) and strictly gated behind human-reviewed `search_policy` evidence.
- Full disclosures: [docs/AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md) and [docs/ASSISTANT_EVALUATION.md](docs/ASSISTANT_EVALUATION.md).

---

## Known Limitations

- **Human policy review pending (0/40):** `bd-2025-12-10-v2` FAQs are AI-audited against the Bengali PDF scan ([FINAL_POLICY_AUDIT.md](docs/FINAL_POLICY_AUDIT.md)) but await human reviewer sign-off; `search_policy()` safely returns `[]`.
- **No official government integration:** Schedule 2 must be completed and submitted outside ShrutiLekhok; authority decisions are student-reported.
- **Synthetic demo data:** All accounts, plans, impact counts, and heatmap bands are illustrative.
- **Per-instance API limiter:** Sliding-window API limiter complements global PostgreSQL throttles (`PT429`).
- **Automated 5-role Playwright mutations:** Pending private demo credentials in local CI runner; public/auth-gate smoke suite runs cleanly without secrets.

---

## Team & Verified Contributions (from Git History)

- **Sifat Mazib** (`scoobydoosifat`) — 77 non-merge commits across backend integration, typed RPCs, assistant scope/privacy/grounding guards, Token Harbor DeepSeek integration, interactive Bangladesh heatmap, UI polish, EN/BN translation, notifications, tests, demo video, and deployment.
- **Pramit Datta** (`Celestial-Pramit`) — 33 non-merge commits across database foundation, migrations/policy integration, portal fixes, hero cobalt mosaic design system, and release integration.

*(Confirm full registered team roster in the official SEU CS SPARK 2026 submission portal before final lock.)*

---

## Key Documentation

- [FINAL_POLICY_AUDIT.md](docs/FINAL_POLICY_AUDIT.md) · [FAQ_REVIEW.md](docs/FAQ_REVIEW.md) · [POLICY_VALIDATION.md](docs/POLICY_VALIDATION.md)
- [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) · [TEST_RESULTS.md](docs/TEST_RESULTS.md)
- [ASSISTANT_ARCHITECTURE.md](docs/ASSISTANT_ARCHITECTURE.md) · [ASSISTANT_EVALUATION.md](docs/ASSISTANT_EVALUATION.md) · [AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md)
- [DEMO_SCENARIOS.md](docs/DEMO_SCENARIOS.md) · [FINAL_DEMO_SCRIPT.md](docs/FINAL_DEMO_SCRIPT.md) · [FINAL_HANDOFF.md](docs/FINAL_HANDOFF.md) · [FINAL_SUBMISSION.md](docs/FINAL_SUBMISSION.md)
- [DEPLOYMENT_CHECKLIST.md](docs/DEPLOYMENT_CHECKLIST.md) · [SUBMISSION_CHECKLIST.md](docs/SUBMISSION_CHECKLIST.md)
