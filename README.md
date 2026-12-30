# ShrutiLekhok

**Every Voice Deserves to Be Written.**

**Database handoff** · 31 December 2026
**Context:** Bangladesh public and class examinations; SEU CS SPARK 2026, Domain B / SDG 10  
**Database status** — Migrations 001–018 are deployed. The [verification record](docs/TEST_RESULTS.md) covers five synthetic accounts and the database branch. Application integration and public release checks remain separate.

Start with the [Sifat handoff and recovery procedure](docs/DEPLOYMENT_CHECKLIST.md), [security review](docs/SECURITY_AUDIT.md) and [policy validation](docs/POLICY_VALIDATION.md). Use the [judge scenarios](docs/DEMO_SCENARIOS.md) and [submission checklist](docs/SUBMISSION_CHECKLIST.md) for the final build.

## Local setup

Use Node.js 20.9 or newer. Run `npm ci`, copy `.env.example` to `.env.local` and configure the public Supabase URL, publishable key and site URL. Allow the site's `/auth/callback` URL in Supabase Auth. Apply the identity migration before creating users. Follow the [database handoff](docs/DATABASE_DESIGN.md) for the remaining migrations and restricted admin provisioning. Run `npm run dev`.

The profile role controls the landing page. Check session and ownership again inside every protected data operation. Layout checks alone cannot authorize server actions.

## AI and third-party disclosure

ShrutiLekhok helps exam candidates coordinate with scribes. The team selected the problem, defined the journeys and is responsible for the implementation, testing and submission. OpenAI Codex assisted with design, authentication and integration code, SQL and migration work, synthetic fixtures, bilingual FAQ drafting and correction, tests, review and documentation. AI review does not establish human approval or official endorsement.

The database provides fixed bilingual FAQs, a saved fallback and scoped read-only assistant tools. The backend preview at e8acba8 includes optional Google generative AI via the Vercel AI SDK and @ai-sdk/google. Model availability and output were not verified. If enabled, declare the actual model and what data leaves the server. Keep messages, contact information, IDs and medical evidence out of prompts and logs. Do not advertise autonomous submission or government integration.

| Component | Contribution |
|---|---|
| Next.js, React, React DOM, TypeScript, Node.js | Application framework, rendering, language and runtime |
| Supabase Auth, PostgreSQL, btree_gist, @supabase/ssr, @supabase/supabase-js and Supabase CLI | Sessions, data, exclusion constraints, client access, migration and testing |
| React Hook Form, @hookform/resolvers, Zod | Forms and validation |
| Tailwind CSS, @tailwindcss/postcss, PostCSS, clsx, class-variance-authority, tailwind-merge, Lucide React | Styling, component variants and icons |
| ESLint, eslint-config-next, Vitest, Node and React type packages | Development and verification |
| GitHub, GitHub Actions | Source history and automated checks |
| Temporary local tools | Embedded PostgreSQL 17, node-postgres and Poppler for concurrency and policy inspection. No runtime dependency. |
| [Ministry policy via Dhaka Board](https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf) | Bengali policy, education limits and original Schedule 2. English explanations are unofficial. |
| [National district directory](https://bangladesh.gov.bd/views/district-list/) | District names. Application codes and demonstration bands are synthetic or locally assigned. |

Cross-check package-lock.json in the submitted commit for exact versions and transitive dependencies. Before submission reconcile all teammates’ AI tools, hosting provider, assets, maps, fonts, UI kit components, datasets and licences. Publish the consolidated disclosure in README and live /docs. This inventory covers the reviewed database branch and named backend preview.

ShrutiLekhok bridges students and families with prospective scribes through policy-aware discovery, private invitations, primary/optional backup coordination, private messaging, consent-based contact reveal, and a student-managed live preparation timeline. An agentic query assistant explains vetted policy and next steps. A privacy-preserving district heatmap highlights broad availability gaps. Examination authorities make all formal decisions independently.

## Read in this order

1. [PRD](docs/PRD.md) — product scope, actors, navigation, features and acceptance.
2. [User journeys](docs/USER_JOURNEYS.md) — happy paths and exceptional scenarios.
3. [Business rules](docs/BUSINESS_RULES.md) — policy-derived, product and security boundaries.
4. [State machines](docs/STATE_MACHINES.md) — separate invitation, confirmation, authority and progress states.
5. [Architecture and ERD](docs/ARCHITECTURE_AND_ERD.md) — technology, modules, schema, access, contracts, AI and heatmap.
6. [Implementation and test plan](docs/IMPLEMENTATION_AND_TEST_PLAN.md) — phases, coverage and hackathon execution.
7. [Team workflow](docs/TEAM_WORKFLOW.md) — rotating three-person roles and AI coding agent guidance.

[Complete development roadmap](docs/COMPLETE_DEVELOPMENT_ROADMAP.md) is the cross-document implementation index, not a competing set of requirements.

## Non-negotiable product decisions

- No generation, editing, pre-filling, storage of completed or submission of the official application; link the original PDF only.
- Timeline is manually updated by student; live refers to persisted application state, never an authority feed.
- Private invitations only. No public student requests, exact locations or identity exposure.
- Before student confirms accepted invitation, use in-app messages. Afterwards WhatsApp contact is available only to exact confirmed pair with consent.
- Primary and optional backup; both are not required. Conflicts checked transactionally.
- Independent per-scribe authority decisions labelled Student-reported; platform verification is not government approval. No government/board/centre API or authority login.
- Read-only grounded agentic chatbot; no application generation or autonomous changes. Privacy-safe district heatmap only.
- Next.js + TypeScript + Supabase + Vercel; no Spring Boot, video calls or payments.
- Central My Exam Plan workspace; Bangladesh context, Bangla/English-ready accessible interface.
- No real minors or sensitive evidence in demo; real rollout requires safeguarding and policy review.

## Official policy

Ministry of Education, Secondary and Higher Education Division, Public and Class Examination Scribe Service Policy 2025, dated 10 December 2025. [Original policy PDF including Schedule 2](https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf). This documentation preserves the supplied policy interpretation; the link and later authority notices must be verified before implementation of ambiguous rules or public launch. No fresh legal verification is claimed by this document revision.

## Use with Codex / Antigravity

> Read README.md and every file in docs/ before changing code. These documents are the product and engineering source of truth. Report ambiguities and propose a phased implementation plan. Implement only the requested phase. Do not invent policy rules, routes, fields, permissions or user flows. Resolve any conflict before coding. Add tests for every business-rule change. Never expose secrets or bypass Supabase RLS. If unclear, ask instead of guessing.

Every change states document/section, reason, policy interpretation, UX/schema/security impact and tests. Rules in BUSINESS_RULES and STATE_MACHINES govern behaviour; ARCHITECTURE_AND_ERD governs implementation contracts; PRD governs scope. If conflicts exist, stop and resolve them explicitly.

Earlier planning documents describe the intended product. Use the dated verification record for measured results.
