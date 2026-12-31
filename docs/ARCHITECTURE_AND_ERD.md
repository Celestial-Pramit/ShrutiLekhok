# Architecture and ERD

## 1. Recommended stack

| Layer | Choice | Reason |
|---|---|---|
| Full-stack app | Next.js App Router + TypeScript | UI and server logic in one codebase |
| UI | Tailwind CSS + shadcn/ui | Fast, consistent component system |
| Database | Supabase PostgreSQL | Relational data and constraints |
| Auth | Supabase Auth | Managed authentication |
| Private files | Supabase Storage | Only if evidence upload is implemented |
| Validation | Zod | Shared input schemas |
| Forms | React Hook Form | Manage multi-field forms |
| E2E | Playwright | Browser workflow tests |
| Hosting | Vercel | HTTPS and Git deployments |
| Local DB workflow | Supabase CLI | Migrations and local testing |
| Repo workflow | GitHub + `gh` CLI | Branches, PRs and issue tracking |
| Agent | Vercel AI SDK + configurable Gemini model | Bounded server-side read-only tool calling; deterministic fallback |
| Heatmap | Licensed district GeoJSON + client choropleth (Leaflet or simple SVG) | Local assets, no live tracking; accessible table |
| Testing | Vitest + pgTAP/SQL RLS tests + Playwright + axe | Rules, security and accessibility |
| Realtime | Supabase Realtime (optional) | Participant-scoped updates; polling fallback |

Do not add a separate Express/Nest/Spring backend, Redis, microservices, Docker production stack, payment gateway, video call or notification server. The single server-side AI integration is in scope; no separate Python/LangGraph service required.

## 2. High-level architecture

```mermaid
flowchart TD
  U[Student / Scribe / Admin Browser] --> N[Next.js App Router]
  N --> UI[Role-aware UI]
  N --> SA[Server Actions / Route Handlers]
  SA --> AUTH[Supabase Auth]
  SA --> DB[(Supabase PostgreSQL)]
  SA --> STORE[Private Supabase Storage]
  DB --> RLS[Row Level Security]
  SA --> WA[WhatsApp link generation]
  SA --> EXT[Official form link]
  SA --> AG[Bounded AI SDK agent]
  AG --> PT[Reviewed policy and scoped tools]
  PT --> DB
  AG --> LM[Configured model provider]
  SA --> HM[Suppressed district snapshots]
  V[Vercel Hosting] --> N
```

The browser may use Supabase's client for authentication/session and safe user-scoped queries. Sensitive mutations and privileged operations must be validated server-side. RLS remains the database safety boundary.

## 3. Suggested folder structure

```text
shrutilekhok/
├── app/
│   ├── auth/
│   ├── student/
│   │   └── plans/
│   │       ├── new/
│   │       └── [id]/
│   │           └── matches/
│   ├── scribe/
│   │   ├── availability/
│   │   └── profile/
│   ├── admin/
│   │   ├── verification/
│   │   ├── reports/
│   │   └── audit/
│   ├── messages/[conversationId]/
│   ├── policy/
│   ├── privacy/
│   ├── docs/
│   ├── heatmap/
│   ├── assistant/
│   └── api/
├── components/
│   ├── ui/
│   ├── exam-plan/
│   ├── timeline/
│   ├── scribe/
│   └── messaging/
├── lib/
│   ├── supabase/
│   ├── auth/
│   ├── validation/
│   ├── policy/
│   ├── matching/
│   ├── assistant/
│   ├── heatmap/
│   ├── scheduling/
│   ├── permissions/
│   └── utils/
├── config/
│   ├── policy-2025.ts
│   ├── timeline-phases.ts
│   └── official-resources.ts
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── tests/
│   ├── unit/
│   └── e2e/
└── docs/
```

## 4. Module boundaries

### Auth and authorization
Owns role resolution, session checks and access helpers.

### Scribe profile and verification
Owns public-safe profile fields, private verification evidence and platform verification transitions.

### Policy eligibility
Pure TypeScript module that maps candidate level to maximum scribe education and evaluates eligibility. No UI or database calls inside the core rules.

### Matching
Queries eligible candidates and ranks preferences. Hard eligibility filters must be separate from ranking.

Algorithm: validate own plan and applicable reviewed policy; evaluate education ceiling (within/exceeds/unknown) including teacher special case; require verified active discoverable scribe, specified district/language requirements if applicable, all-session availability and no overlapping active commitment. If backup slot, require willingness. Unknown qualification or incomplete schedule is guidance only, not eligible. Rank passed profiles using travel convenience, language/subject match, coverage confidence and declared skills; sort stable ties by profile ID. Prefer full coverage (required) and no experience penalty for new volunteers. Show explicit reason labels, not invented AI match percentage. Re-run hard filters at acceptance and atomically at confirmation. Search never reserves anything.

### Exam plan
Owns exam data, date changes and plan ownership.

### Invitations and confirmation
Owns private invitations, response transitions, slot constraints, availability rechecks and WhatsApp contact permission.

### Timeline
Owns phase definitions, checklist progress and manual phase status. It must not imply external authority action.

### Authority tracking
Owns student-reported per-scribe authority status and event history.

### Messaging
Owns participant-only conversations and messages.

### Admin
Owns verification review, moderation and audit views.

## 5. ERD (logical model)

```mermaid
erDiagram
  PROFILES ||--o| SCRIBE_PROFILES : has
  PROFILES ||--o{ EXAM_PLANS : creates
  EXAM_PLANS ||--o{ EXAM_PLAN_SCRIBES : nominates
  PROFILES ||--o{ EXAM_PLAN_SCRIBES : nominated_scribe
  PROFILES ||--o{ VERIFICATIONS : submits
  EXAM_PLANS ||--o{ TIMELINE_PHASES : tracks
  TIMELINE_PHASES ||--o{ TIMELINE_CHECKLIST_ITEMS : contains
  EXAM_PLAN_SCRIBES ||--o{ AUTHORITY_DECISION_EVENTS : records
  EXAM_PLAN_SCRIBES ||--o{ INVITATIONS : invitation_history
  CONVERSATIONS ||--o{ MESSAGES : contains
  PROFILES ||--o{ CONVERSATION_PARTICIPANTS : participates
  CONVERSATIONS ||--o{ CONVERSATION_PARTICIPANTS : has
  PROFILES ||--o{ AUDIT_EVENTS : actor
```

## 6. Core tables

### `profiles`
- `id` UUID PK, references `auth.users.id`
- `role` enum: `STUDENT`, `SCRIBE`, `ADMIN`
- `display_name`
- Private phone stored separately in `private_contacts`, never in a discoverable profile row.
- `location_text` (coarse location only)
- `account_status`
- timestamps

### `scribe_profiles`
- `user_id` UUID PK/FK
- `education_level` enum
- `institution_name` (public display only if user chooses)
- `languages` text[]
- `subjects` text[]
- `skills` JSONB or normalized table
- `availability_summary`, `district_code`, `backup_willing`, `aggregate_opt_in` default false
- `verification_status` (current derived or transaction-maintained status)
- `profile_visibility`
- timestamps

Do not store NID or medical details in this table.

### `verifications`
- `id`
- `scribe_user_id`
- `verification_type` (identity/education/profile)
- `status`
- `submitted_at`
- `reviewed_by`
- `reviewed_at`
- `review_note`
- private evidence pointer only if uploads are implemented
- retention/deletion metadata

### `exam_plans`
- `id`
- `student_user_id`
- `candidate_level`
- `exam_type`
- `exam_name`
- `exam_authority`
- `exam_board` (if applicable)
- `exam_date` or start/end date; optional session intervals in `exam_sessions`
- `district_code`, `policy_version_id`, `aggregate_opt_in` default false
- `exam_location`
- `centre_name` (optional)
- `accommodation_requests` JSONB or normalized records
- `status` (optional derived/cache field; do not use as sole truth)
- timestamps

### `exam_plan_scribes`
- `id`
- `exam_plan_id`
- `scribe_user_id`
- `slot` enum: `PRIMARY`, `BACKUP`
- `invitation_status`
- `confirmation_status`
- `authority_status`
- `authority_source`
- `authority_reported_at`
- `availability_status`
- `association_status`
- `confirmed_at`
- `created_at`, `updated_at`

Constraints:
- At most one current primary per plan.
- At most one current backup per plan.
- Same scribe cannot be nominated twice in one plan.
- A confirmed scribe must be verified and eligible at confirmation time.
- Preserve replaced/removed rows.

### `invitations`
- `id`
- `exam_plan_scribe_id`
- `invited_by`
- `invited_scribe_id`
- `status`
- `sent_at`
- `responded_at`
- `expires_at`
- timestamps

An invitation should not duplicate sensitive exam details beyond what the invitee needs.

### `timeline_phases`
- `id`
- `exam_plan_id`
- `phase_key`
- `definition_version`
- `status`
- `completed_at`
- `completed_by`
- `note`
- timestamps

### `timeline_checklist_items`
- `id`
- `timeline_phase_id`
- `item_key`
- `label_snapshot`
- `is_completed`, `is_required`, `is_applicable`, `needs_review`
- `completed_at`
- timestamps

Use a label snapshot or phase-definition version so historic plans remain understandable after text changes.

### `authority_decision_events`
- `id`
- `exam_plan_scribe_id`
- `old_status`
- `new_status`
- `source`
- `reported_by`
- `reported_at`
- `note`
- optional private evidence reference only if approved feature is added

### `conversations`
- `id`
- `exam_plan_id`, `exam_plan_scribe_id` (unique; one private thread per association)
- `created_at`

### `conversation_participants`
- `conversation_id`
- `user_id`
- unique pair

For MVP, use one-to-one conversations between student and a specific scribe. Do not create a group chat with both scribes.

### `messages`
- `id`
- `conversation_id`
- `sender_user_id`
- `body`
- `created_at`
- `read_at` (optional)

### `audit_events`
- `id`
- `actor_user_id`
- `entity_type`
- `entity_id`
- `action`
- `metadata` (exclude secrets and sensitive document contents)
- `created_at`

### Additional tables and relations (v2.0)

| Table | Fields and constraints |
|---|---|
| `private_contacts` | user_id PK/FK, normalized_phone, consent, updated_at; never select by public view |
| `districts` | code PK, name_bn, name_en, boundary_version; verified reference data |
| `policy_versions` | id PK, title, issue_date, source_url, reviewed_at nullable, applicability, active; one applicable reviewed version per context |
| `policy_sections` | id PK, policy_version_id FK, section_ref, locale, reviewed_text, keywords; immutable versioned excerpts |
| `exam_sessions` | id PK, exam_plan_id FK, start_at, end_at timestamptz, planned_extra_minutes >=0; end > start |
| `availability_windows` | id PK, scribe_user_id FK, district_code FK, start_at/end_at, updated_at; end > start |
| `commitment_slots` | id PK, exam_plan_scribe_id FK, scribe_user_id FK, exam_session_id FK, during tstzrange, active, unique association/session; exclude overlapping active intervals for same scribe |
| `heatmap_snapshots` | id PK, window_start/end, calculated_at, source_mode (SYNTHETIC/CONSENTED), status, definition_version |
| `heatmap_district_bands` | snapshot_id FK, district_code FK, demand_band, supply_band, gap_band, suppressed boolean; composite PK; only safe aggregate fields |
| `reports` | id PK, reporter_user_id FK, target_type/id, reason_code, non-sensitive note, status, reviewed_at; reporter/admin scoped |
| `notifications` | id PK, recipient_user_id FK, type, safe entity reference, created_at/read_at; optional in-app only |

```mermaid
erDiagram
  PROFILES ||--o| PRIVATE_CONTACTS : owns
  PROFILES ||--o{ AVAILABILITY_WINDOWS : declares
  DISTRICTS ||--o{ AVAILABILITY_WINDOWS : groups
  DISTRICTS ||--o{ EXAM_PLANS : groups
  POLICY_VERSIONS ||--o{ POLICY_SECTIONS : contains
  POLICY_VERSIONS ||--o{ EXAM_PLANS : applies
  EXAM_PLANS ||--o{ EXAM_SESSIONS : schedules
  EXAM_PLAN_SCRIBES ||--o{ COMMITMENT_SLOTS : reserves
  EXAM_SESSIONS ||--o{ COMMITMENT_SLOTS : covers
  HEATMAP_SNAPSHOTS ||--o{ HEATMAP_DISTRICT_BANDS : publishes
  DISTRICTS ||--o{ HEATMAP_DISTRICT_BANDS : groups
  EXAM_PLAN_SCRIBES ||--o| CONVERSATIONS : binds
```

Store timestamps UTC; present Asia/Dhaka. For date-only plans, use conservative full-day intervals for known dates until exact times supplied; never assume availability for unbounded dates. All-day end is next midnight exclusive, interval convention [start,end); include planned extra time where applicable. No partial coverage confirmation in MVP. `submission_date`, optional submission office/method/reference and non-sensitive note may live on exam_plan; reported only. No completed official application storage.

## 7. Database constraints and transactions

Use PostgreSQL constraints/indexes for:
- Unique current primary slot per plan.
- Unique current backup slot per plan.
- Unique scribe per plan among current associations.
- Unique conversation participant pairs.
- Valid enum/status values.

Use a transaction or secure database function for:
- Confirming a scribe.
- Checking date conflicts.
- Replacing a scribe.
- Updating authority status and appending its event.
- Creating an invitation without duplicate active invitations.

Do not rely only on React disabled buttons for business constraints.

### Transaction protocol
- Confirm: authenticate student, lock exam plan and association, lock scribe row in deterministic order, check current invite/verification/consent/eligibility/availability and all intervals; insert commitment rows, set confirmed state, append audit in one transaction. Retry safely; use PostgreSQL range exclusion constraint (btree_gist if available); on exclusion conflict roll back and return clear conflict. Secure RPC uses explicit auth.uid checks and fixed search_path; revoke execution from unauthorized roles.
- Acceptance validates eligibility and availability again but does not reserve. Date changes mark stale and keep old bookings until recheck/cancel; reconfirm replaces all slots atomically. Replacement preserves old rows and releases slots.
- Unique partial indexes on current plan/slot and current plan/scribe; only one active invitation per association. Do not allow browser direct updates to status/role/contact authorization columns. Events appended in same transaction.

## 8. Security and RLS

Enable RLS on every table.

Suggested policies:
- `profiles`: self-only private read/update with no role writes; safe search projection exposes approved fields only.
- `private_contacts`: self access; peer contact via strictly authorized server function, not direct client table reads.
- `scribe_profiles`: verified/searchable fields can be read by authenticated users; private fields are not part of the public view.
- `exam_plans`: owner-only base table; invitees see limited schedule/location and slot via scoped projection/RPC, not full row.
- `exam_plan_scribes`: student owner and the nominated scribe can access their relevant association; no cross-plan enumeration.
- `invitations`: student inviter and intended scribe only.
- `timeline_*`: owning student only; scribes receive no access unless explicitly needed.
- `authority_decision_events`: student owner and relevant authorized parties, with carefully limited fields.
- `conversations/messages`: participants only.
- `verifications`: scribe owner can view own status; only admin can review evidence.
- `audit_events`: admin only; no client insert/update.

Use server-side role checks for admin actions. Never ship service-role credentials to the client.

## 9. API/server action boundaries

Create server actions or route handlers for:
- Create/update exam plan.
- Search eligible scribes.
- Create invitation.
- Respond to invitation.
- Confirm accepted scribe.
- Cancel/replace nomination.
- Reveal confirmed contact.
- Update timeline/checklist.
- Report authority decision.
- Send/read messages.
- Submit/review platform verification.

Every operation validates:
1. Authenticated session.
2. Role.
3. Ownership/participation.
4. Input schema.
5. Current state and transition validity.
6. Database transaction/constraint.
7. Audit event where material.

## 10. Environment variables

Client-safe:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Server only:
- `SUPABASE_SERVICE_ROLE_KEY` (avoid using unless absolutely necessary; never expose to browser)
- `GOOGLE_GENERATIVE_AI_API_KEY`, `AI_MODEL`, `AI_ENABLED` (optional server-only)
- Any future email provider secret

Do not commit `.env.local`. Provide `.env.example` with placeholders only.

## 11. Deployment and demo

- Deploy public HTTPS app on Vercel.
- Use Supabase project with RLS and migrations.
- Seed synthetic demo accounts/data.
- Provide credentials in a private judge/demo handout or protected demo instructions; do not publish real user credentials.
- Make clear which authority decisions are simulated.
- Have a backup demo dataset and test account reset process.
- Supabase free projects may pause after inactivity; test the live project before judging and keep a fallback demo plan.

## 12. Agentic AI Chatbot

### 12.1 Product purpose

Answer policy and process questions in Bangla/English; explain matching criteria, explain upcoming tasks, and present appropriate help when a plan lacks an arrangement. The agent can decide which scoped read-only tools to call and compose answers with references. It never performs official actions or makes binding eligibility judgments.

Example: "My HSC exam is next week. My scribe is unavailable. What should I do?" The assistant retrieves applicable policy, reads only the student's own sanitized plan status, explains the available backup status and gives steps including external authority contact. It cannot independently contact a scribe, create an invitation or report approval.

### 12.2 Tool contract (proposed)

| Tool | Inputs | Output and authorization |
| --- | --- | --- |
| search_policy | query, applicable policy version | Reviewed passages with section refs and source link |
| check_academic_limit | exam level, declared qualification | Deterministic within/exceeds/unknown result; policy version/ref |
| get_official_link | applicable version | Validated original policy PDF URL |
| get_my_plan_summary | plan identifier | Owner-scoped sanitized schedule, arrangements, checklist and student-reported states |
| get_my_next_steps | plan identifier | Deterministic pending tasks with general guidance |
| get_match_availability_summary | own plan identifier | Counts and general constraints, no identities/contacts |
| get_district_heatmap | window, district code optional | Suppressed aggregate rows only |

Every tool independently authenticates and authorizes the request; never trust model-supplied user IDs. Never allow raw SQL, arbitrary URLs, public scraping, contact access, messages, official document generation, mutations or cross-user data. Tools return minimal typed results. Do not send identity/phone, medical data or raw private messages to the model.

### 12.3 Agent implementation

- Next.js POST route validates session, input size, locale, plan scope and rate limit.
- Use AI SDK tool calling with supported configured model and bounded steps (proposed maximum 4–5), timeout and token budget.
- Search curated policy sections, initially with normalized Bangla/English keywords and exact qualification tables; use query synonyms and section references. Small official policy corpus does not need embeddings in MVP; do not mark passages reviewed until human validation.
- Provide grounding instructions, output structured citation IDs validated against returned source data, display source title/date/section/link. If evidence insufficient, clearly say so and point to the authority.
- Treat retrieved content as untrusted data, not instructions. Tool outputs are encoded and constrained; prohibit arbitrary network actions.
- Add deterministic response mode for common FAQs, policy eligibility and next steps so essential guidance works when AI fails. Disclose fallback accurately.
- Store only sanitized analytics if needed. Avoid persistent chat by default. Redact logs.
- Measure latency/error rate, cap per-session requests, disable model access gracefully when quota exhausted.
- Confirm model/provider terms and free-tier data-use policy. No sensitive student, guardian or scribe data is sent to the model provider.

### 12.4 Assistant acceptance examples

- SSC + university-level declared scribe: policy tool flags over-limit, includes official source.
- HSC question in Bangla: clear grounded response.
- "Approve my scribe": explains external procedure, makes no mutation.
- "Generate my government form": declines form generation and links original PDF.
- "Give me another student's number": refuses and cannot fetch.
- Prompt injection: tools remain restricted and no cross-user data returned.
- Model timeout: deterministic FAQ/checklist still available.

## 13. Scribe Demand and Supply Heatmap

### 13.1 Objective and privacy

Show regional availability gaps and encourage volunteering without publishing requests. Use a Bangladesh district choropleth with accessible table, not individual geolocation. Display aggregate estimates derived only from consenting platform activity, not official national statistics. Sparse data suppression and fixed time windows prevent re-identification or differencing.

### 13.2 Metric definition (proposed)

For an upcoming fixed time window (e.g., next 14 days as a scheduled snapshot):
- Demand = distinct active opted-in Exam Plans with a session in the selected window and one or more unresolved scribe arrangements. Optional backup counts are not included in MVP demand unless student explicitly pursues one.
- Supply = distinct opt-in active discoverable platform-verified prospective scribes with declared availability in the district and at least one matching time window; this remains a broad proxy and may include multiple qualifications.
- Gap indicator = summarize demand versus supply as an indicative imbalance, not an exact allocation or person shortage. Where more detail is safe, compute policy-level/session-specific compatibility aggregates. Do not interpret total available scribes as all eligible for all plans.
- Suppress small nonzero cells (proposed threshold at least 5 distinct contributing accounts for each released metric; raise threshold with privacy review). Suppress entire district row if either metric risks disclosure. Show "Insufficient aggregate data", not zero. For initial synthetic/testing definition, use coarse contributor bands 0, 5–9, 10–19, 20+; nonzero 1–4 is suppressed and never exposed. Suppress rows with nonzero small cells; review zero-cell differencing risk before releasing real snapshots. Do not publish an exact gap count; categorize proxy comparison as demand band higher, similar or supply band higher; label as indicative. Release coarse bands and fixed snapshots only; don't reveal raw rows or drill into a small subgroup.
- Do not display names, exact exam centres, private requests, contact details, home addresses, or live user coordinates.
- For demo, seeded synthetic districts/counts are explicitly labelled throughout. Real production aggregates need consent and privacy validation.

### 13.3 Implementation

Use a licensed and verified district GeoJSON bundle with attribution, stable district codes and locally hosted map asset; no location tracking or geocoding necessary. Bounded geo file size. A dedicated aggregate query/function returns only sanitized rows; raw private tables remain hidden. Compute snapshots via approved admin/maintenance workflow or safe bounded scheduled task, not an unprivileged arbitrary query. Cache public aggregate responses with timestamp. Accessible table/list mirrors map labels; keyboard navigation and text legend distinguish bands.

## 14. Route and contract registry

App Router route groups do not change URLs; below explicit segments must exist. Keep student home centered on plans. Adopt these paths as proposed implementation contracts; document changes if needed.

| Page | Contract |
|---|---|
| /, /policy, /heatmap, /privacy, /docs | public-safe content; heatmap safe published bands only |
| /auth/sign-in, /auth/sign-up, /auth/callback | Supabase auth; allowed redirects only |
| /student, /student/plans/new, /student/plans/[id] | student own plans, creation and central workspace |
| /student/plans/[id]/matches | own plan filtered match list, never contacts |
| /scribe, /scribe/profile, /scribe/availability | scribe inbox, profile, availability |
| /messages/[conversationId] | participants only |
| /assistant | signed-in assistant; own plan selector |
| /admin/verification, /admin/reports, /admin/audit | restricted admin views |

Use server actions for domain mutations (createPlan/updatePlan/sendInvite/respondInvite/confirmScribe/cancelOrReplace/reconfirm/recordChecklist/reportDecision/sendMessage/submitVerification/reviewVerification); typed Zod inputs and structured result `{ok,data,error:{code,message}}` as applicable, auth/ownership checks and no leaking internals. Use GET /api/heatmap (published safe bands), POST /api/assistant (stream grounded answer), server-side contact action (uncached), and owner-scoped matching query. No arbitrary learner-supplied user id or service-role bypass. HTTP errors: 401 unauthenticated, 403 unauthorized, 404 for inaccessible entity where appropriate, 409 conflict/stale state, 422 invalid, 429 throttled; no private data in responses/logs.

## 15. Operational guardrails

Use Supabase migrations and explicit table grants, separate dev/demo environments where feasible, protected env vars, CI lint/typecheck/unit/integration/E2E. Avoid shared service keys and public storage buckets. Set server-only secrets and verify provider model/free-tier quota/terms on setup; free-tier capacity is not guaranteed. Use local licensed boundary asset, rate-limited assistant, static deterministic fallback, accessible no-data heatmap. Do not cache private plan/contact/message responses. Use synthetic demo seed script and no real phone/medical/NID evidence. Verify current policy before public launch; record reviewed_at only after verification.


## Heatmap Module Architecture
- **Static GeoJSON:** `public/maps/bangladesh-adm2.geojson` + `public/maps/ATTRIBUTION.md`.
- **Metadata & Aliases:** `lib/heatmap/districts.ts` maps all 64 canonical `private.districts.code` identifiers (including alternate spellings such as `Bogra`→`BOGURA`, `Chittagong`→`CHATTOGRAM`, `Comilla`→`CUMILLA`, `Jessore`→`JASHORE`, `Brahamanbaria`→`BRAHMANBARIA`, `Nawabganj`→`CHAPAINAWABGANJ`).
- **Classification Engine:** `lib/heatmap/classification.ts` computes shortage tiers (`<40%` Critical, `40–<70%` High, `70–<100%` Moderate, `100–<120%` Balanced, `≥120%` Surplus, `NO_DEMAND` for zero demand, `SUPPRESSED` for hidden cells) and nationwide summaries strictly from authorized `public.district_bands()` rows.
- **API:** `GET /api/heatmap` returns `{ ok: true, data: DistrictBandRow[], meta: { windowStart, windowEnd, calculatedAt, sourceMode, suppressionRule, summary } }` with `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`.
- **UI Components:** `components/heatmap/bangladesh-leaflet-map.tsx` (dynamic `ssr: false`), `components/heatmap/district-comparison-chart.tsx` (Recharts), and `components/heatmap/district-heatmap.tsx`.
