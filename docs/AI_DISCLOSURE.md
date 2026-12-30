# AI and Third-Party Disclosure

ShrutiLekhok helps exam candidates in Bangladesh coordinate with scribes under official policy boundaries. The team selected the problem, defined the journeys, and is responsible for the implementation, testing, and submission.

## Generative AI & Coding Assistants Disclosure

- **Development coding assistants:** OpenAI Codex and Google Antigravity assisted with Next.js scaffolding, SQL/RLS design, typed RPC integration, assistant scope/privacy/grounding guards, bilingual FAQ drafting and visual scan comparison, automated test suites, UI/UX refinements, and documentation. **AI review does not establish human approval, legal review, or official government endorsement.**
- **Runtime assistant providers (server-only, no automatic cross-provider failover):**
  - **DeepSeek via Token Harbor** (`AI_PROVIDER=deepseek`, default model `deepseek-v4.1-flash:free`, endpoint `https://tokenharbor.ai/v1/chat/completions`).
  - **Optional Google Gemini** via Vercel AI SDK (`ai@7.1.23`, `@ai-sdk/google@4.0.150`, default model `gemini-2.5-flash`).
  - **`AI_ENABLED=false`** is the safe fallback default in `.env.example`; production enables `AI_ENABLED=true` with **DeepSeek via Token Harbor** (`deepseek-v4.1-flash:free`) running a bounded 4-round, 8-tool-call, **strictly read-only** agent loop (7 tools: `search_policy`, `check_academic_limit`, `calculate_extra_time`, `get_my_plan_and_steps`, `get_match_availability`, `get_platform_guide`, `get_district_band`). Pre-model guards block emails, phone numbers, NID-length IDs, auth tokens, prompt overrides, and imperative disallowed actions. Post-model validation checks URLs, `§N(sub)` / `Schedule N` refs, and BN-normalized numbers against current-turn tool outputs only (never client history).
  - Because `bd-2025-12-10-v2` currently has **0/40** human approvals, `public.search_policy()` returns `[]` and the `search_policy` tool falls back to the audited reference bundle **explicitly tagged `DRAFT_PENDING_HUMAN_REVIEW`** with a visible UI badge and verification reminder. Once authorized human reviewers sign off, it automatically switches to `HUMAN_REVIEWED` passages.
- **No autonomous government action:** ShrutiLekhok never generates, pre-fills, stores completed versions of, or submits the official Schedule 2 application form, and never approves scribes on behalf of examination authorities.

## Third-Party Libraries, Services, Fonts & Data Sources

| Component | Contribution |
|---|---|
| Next.js 16.5.3, React 19, React DOM, TypeScript 5.9, Node.js ≥20.9 | Application framework (App Router, Turbopack), rendering, language, and runtime |
| Supabase Auth, PostgreSQL, `btree_gist`, `@supabase/ssr`, `@supabase/supabase-js`, Supabase CLI | Sessions, RLS, `private` schema isolation, exclusion constraints, typed RPC access, and migration tooling |
| Vercel | Application hosting, preview/production deployments, and edge response headers |
| Token Harbor (DeepSeek) | Optional OpenAI-compatible server-only LLM inference provider |
| Vercel AI SDK (`ai`), `@ai-sdk/google` | Optional Gemini tool-calling integration (used only when `AI_PROVIDER=gemini`) |
| React Hook Form, `@hookform/resolvers`, Zod | Accessible form state and strict request/RPC schema validation |
| Tailwind CSS v4, `@tailwindcss/postcss`, PostCSS, `clsx`, `class-variance-authority`, `tailwind-merge`, Lucide React | Design system styling, component variants, and icons |
| Google Fonts (`Inter`, `Plus Jakarta Sans`, `Noto Sans Bengali`) | Loaded via `next/font/google` for English and Bangla legibility |
| ESLint, `eslint-config-next`, Vitest | Static analysis, linting, and unit/evaluation testing |
| GitHub, GitHub Actions | Source control, code review history, and automated CI checks |
| Temporary local verification tools | Embedded PostgreSQL 17, `node-postgres`, Poppler (used only during verification, no runtime dependency) |
| [Ministry of Education Policy PDF via Dhaka Education Board](https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf) | Controlling Bengali policy dated 10 Dec 2025 (forwarded 22 Dec 2025), Schedule 1, and original Schedule 2 form. English explanations are unofficial. |
| [Bangladesh National District Directory](https://bangladesh.gov.bd/views/district-list/) | Official 64 district names. Application codes and demonstration bands are synthetic/illustrative. |

Cross-check `package-lock.json` in the submitted commit for exact versions and transitive dependencies. Keep this disclosure synchronized with `README.md`, live `/docs`, `docs/ASSISTANT_EVALUATION.md`, `docs/SECURITY_AUDIT.md`, and `docs/TEST_RESULTS.md`.
