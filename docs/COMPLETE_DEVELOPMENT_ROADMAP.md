# ShrutiLekhok — Complete Development Roadmap

*Every Voice Deserves to Be Written.*

Version 2.0 | Pre-development | Bangladesh | SEU CS SPARK 2026

This is the implementation index for the seven detailed specifications. It is not a separate source of database or policy rules.

## 1. Product strategy and scope

Students who require writing assistance face the combined problems of locating a suitable scribe, obtaining cooperation, preparing official documents, managing deadlines and planning for absence. ShrutiLekhok reduces coordination friction, not authority responsibilities. Families assist students offline or alongside them; separate delegated accounts are future scope. See [PRD](PRD.md) for requirements FR-01–FR-16 and non-goals.

### Core flow

Create exam plan → policy-aware matching → private invite → accept → student confirm → scoped contact reveal and coordination → meet and collect information → download original official form → student independently submits → manually report each authority decision → complete final preparation → qualified reported readiness.

The live timeline is central; it shows what is done, what is left, what needs review and what to do next. It never syncs official approval. A reported-approved, available confirmed backup can keep the plan viable if the primary is rejected.

### Distinctive features

- Deterministic policy eligibility plus full-session scheduling and reasoned ranking.
- Independent primary/backup nomination, status tracking and replacement.
- Live student-managed progress timeline, checklist, seven-day milestone warning and readiness.
- Read-only agentic assistant: reviewed policy and own-plan next steps, Bangla/English, grounded citations and fallback.
- Privacy-preserving district heatmap: opt-in snapshot bands; suppress small cells; no exact student locations or public requests.

## 2. Technology and architecture

Next.js App Router, TypeScript, Tailwind CSS and shadcn/ui; Supabase PostgreSQL, Auth, RLS, optional Realtime and private Storage only where approved; Zod and React Hook Form; Vercel AI SDK with a configurable Gemini model; licensed district GeoJSON and choropleth/table; Vitest, SQL/pgTAP, Playwright and axe; Vercel, GitHub, Supabase CLI. Use a monolith with modular domain services, not separate backend services.

```mermaid
flowchart TD
  A[Browser: student / scribe / platform admin] --> B[Next.js UI / server actions]
  B --> C[Supabase Auth and PostgreSQL RLS]
  B --> D[Official PDF link]
  B --> E[Confirmed-pair contact action]
  B --> F[Scoped agent route]
  F --> G[Reviewed policy and typed read-only tools]
  G --> C
  F --> H[Configured model or deterministic fallback]
  B --> I[Published safe heatmap snapshot]
  I --> C
```

See [Architecture and ERD](ARCHITECTURE_AND_ERD.md) for normalized table relationships, routes, transaction protocol, AI tool contract, heatmap aggregation, environment variables and security. No official APIs or direct authority verification are integrated.

## 3. Priority and development gates

| Gate | Output | Exit test |
|---|---|---|
| 0 | Agree policies, routes, schema and state contracts; fresh repo and CI | All three members run local scaffold |
| 1 | Auth, roles, RLS, base layouts and migration/seed | Real role/account isolation |
| 2 | Scribe profiles, platform verification, intervals, policy module | Unverified/ineligible profiles excluded |
| 3 | Exam plan, search, private invites and independent responses | Primary and optional backup; no public requests |
| 4 | Confirmation transaction, contact guard, messaging | No double bookings or contact leaks |
| 5 | Live checklist, PDF link, student-reported decisions, readiness | Correct independent statuses and date-change review |
| 6 | Scoped agent + safe aggregate heatmap | Grounded read-only answers; privacy suppression |
| 7 | Acceptance tests, access checks, accessibility, deployment and demo | Complete repeatable journey; no unsupported claims |

Follow the detailed phases in [Implementation and Test Plan](IMPLEMENTATION_AND_TEST_PLAN.md), which also includes contest timing, relative schedule and demo preparation. Team roles rotate as described in [Team Workflow](TEAM_WORKFLOW.md). If time is short, simplify the AI tool set and heatmap visualization, not authorization or core workflow.

## 4. Acceptance and release

- Test policy boundaries, unavailable scribes, overlapping sessions, concurrent booking, primary/backup combinations, independent decisions, replacement and date changes.
- Test unauthorized access, scope of contacts, messaging, role restrictions, RLS/column exposure and assistant abuse.
- Test manual timeline completion, reopening, progress denominator and qualified reported readiness.
- Test agent retrieval, citations, safe fallback, sensitive-data exclusion and heatmap consent, suppression, accessible table and synthetic labeling.
- Run lint, typecheck, unit/SQL/integration and E2E checks. Verify official link and authority guidance, live deployment, credentials, seeded demo and exact final commit.

## 5. After hackathon

Pilot with representatives of the intended student and scribe communities. Validate usability, time to accepted/confirmed match, coverage, backup adoption, progress, safe assistant abstentions and heatmap interpretation. Do not claim measured impact before pilot. Production review: current official policy, child safeguarding, privacy/retention, actual accessibility audit, provider data terms, moderation, operational budget and evidence review if separately authorized.

Future options only after scope approval: delegated guardian access, expanded vetted policy registry, privacy-reviewed regional trends, opt-in notifications and calendar convenience. Government integration, official application generation or automatic authority approval remain outside scope.

## 6. References for implementation

- [Official educational examination scribe policy PDF](https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf)
- [UN SDG 10](https://sdgs.un.org/goals/goal10)
- [Next.js](https://nextjs.org/docs)
- [Supabase](https://supabase.com/docs)
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [AI SDK tool calling](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)

Policy and vendor limits must be revalidated before launch. These documents specify intended implementation; no app is built or tested yet.
