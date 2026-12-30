# ShrutiLekhok

**Every Voice Deserves to Be Written.**

**Document set:** 2.0 • Pre-development source of truth • 31 December 2026  
**Context:** Bangladesh public and class examinations; SEU CS SPARK 2026, Domain B / SDG 10  
**Status** Phase 1 integration in progress. Auth and database migrations are implemented but unverified. Dashboard content and later features remain placeholders.

## Local setup

Use Node.js 20.9 or newer. Run `npm ci`, copy `.env.example` to `.env.local` and configure the public Supabase URL, publishable key and site URL. Allow the site's `/auth/callback` URL in Supabase Auth. Apply the identity migration before creating users. Follow the [database handoff](docs/DATABASE_DESIGN.md) for the remaining migrations and restricted admin provisioning. Run `npm run dev`.

The profile role controls the landing page. Check session and ownership again inside every protected data operation. Layout checks alone cannot authorize server actions.

Codex assisted with database design, SQL migrations, integration and authentication code. The team must review these changes and complete the dependency and AI disclosures before submission.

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

All technical choices described are design recommendations, not deployed functions or verified service quotas. The original supplied seven documents are updated copies; this archive is self-contained.
