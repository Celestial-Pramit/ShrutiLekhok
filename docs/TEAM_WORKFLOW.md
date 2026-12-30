# Three-Person Team Workflow

## 1. Team model

The three members do not need permanent specialties. Use rotating ownership so everyone learns the product and no one becomes a bottleneck.

Every task has:
- One **driver** who implements it.
- One **reviewer** who checks behaviour, security and tests.
- One **supporter/tester** who verifies the flow and helps resolve issues.

Rotate these roles each sprint or feature. One person should not merge their own PR without review.

## 2. Suggested rotation

| Work cycle | Member A | Member B | Member C |
|---|---|---|---|
| Cycle 1 | Driver | Reviewer | Tester |
| Cycle 2 | Tester | Driver | Reviewer |
| Cycle 3 | Reviewer | Tester | Driver |

Continue rotating. Assign actual names in the task board.

## 3. Work breakdown by vertical feature

Do not permanently assign “frontend person”, “backend person” and “database person”. For each feature, one driver owns the complete slice:
- UI.
- Server action/API.
- Validation.
- Database migration/policy if needed.
- Tests.
- Documentation.

Other members review and test.

## 4. First task board

### Setup
- [ ] All members clone repo and run app.
- [ ] Agree Node/package manager versions.
- [ ] Create Supabase development project.
- [ ] Set up local Supabase CLI.
- [ ] Add `.env.example`.
- [ ] Set up lint, typecheck and test scripts.
- [ ] Add GitHub issue and PR templates.
- [ ] Enable branch protection.

### First feature slice
- [ ] Auth and role model.
- [ ] Profile basics.
- [ ] Student creates exam plan.
- [ ] Scribe profile and verification status.
- [ ] Policy eligibility module and tests.
- [ ] Private invitation flow.
- [ ] Two-scribe constraints.
- [ ] Confirmation and contact privacy.
- [ ] Timeline.
- [ ] Authority decision tracking.
- [ ] Agentic chatbot: reviewed policy, typed tools, own-plan queries, safe fallback.
- [ ] Heatmap: privacy-safe snapshot, district bands, accessible table.
- [ ] Demo seed and E2E.

## 5. Branch and PR rules

Branch names:
- `feat/<short-feature>`
- `fix/<short-problem>`
- `docs/<short-topic>`
- `test/<short-topic>`

Rules:
1. Never commit directly to `main`.
2. Keep PRs small and focused.
3. PR must describe what changed and how tested.
4. At least one teammate reviews.
5. Run lint, typecheck and tests before merge.
6. Database changes must be migrations, not dashboard-only edits.
7. Do not rewrite shared migration history after it has been applied by teammates.
8. Resolve conflicts with the migration owner/reviewer before merging.

## 6. Daily 10-minute sync

Each member answers:
- What did I finish?
- What am I doing next?
- What is blocked?
- Did I discover a requirement or policy ambiguity?

If policy ambiguity appears, pause that specific rule and check the official policy. Do not make a guess just to keep coding.

## 7. AI coding agent workflow

Use Codex or Antigravity as an implementation assistant, not as the product owner.

For each task, give the agent:
- The relevant documentation files.
- The exact feature/task.
- Files it may change.
- Acceptance criteria.
- Required tests.
- A request to list assumptions and risks before editing.

Do not ask an agent to “build the whole website” in one prompt. That tends to create inconsistent states, insecure database policies and unreviewable code.

Suggested task prompt:

> Read `README.md` and the relevant docs. Implement only [FEATURE]. Before coding, summarize the requirements, affected tables/routes/components, security checks and tests. Do not change unrelated files. Follow existing patterns. Add migrations for schema changes. Add tests for acceptance criteria. Do not invent policy rules. After implementation, report changed files, commands run, test results and known limitations.

## 8. Review checklist

Reviewer checks:
- Does this match PRD and business rules?
- Are state transitions valid?
- Are server-side checks present?
- Does RLS protect the data?
- Are private phone numbers and evidence protected?
- Does the UI distinguish platform verification from authority approval?
- Does the timeline remain manually controlled with separate reported readiness?
- Does the agent call only scoped read-only tools, ground answers, and protect PII?
- Does the heatmap enforce consent, threshold, fixed snapshots and suppression at the server?
- Are error/loading/empty states handled?
- Are tests meaningful?
- Did the agent introduce unnecessary dependencies or architecture?

## 9. Scope discipline

If a feature is not required for the MVP, put it in a later backlog. Do not add:
- Payments.
- Public request feed.
- AI matching service.
- Full chat platform.
- Board API integrations.
- Auto-submission.
- Automatic authority approval.
- NID verification API.
- Video calls.
- Complex notification infrastructure.


## 10. Parallel delivery and handoffs
After agreement on schema, route and state contracts, rotate across three work packages:
- A: student plan, policy matching, live timeline, readiness and accessibility (driver owns end-to-end slice).
- B: auth/RLS, profiles, private invites, confirmations, availability, safe contact and messaging.
- C: curated policy assistant, aggregate heatmap, seed data, deployment/test integration.

Assign driver/reviewer/tester for each slice and change roles next cycle. One migration owner coordinates each shared schema revision. Agree typed inputs, outputs and test fixtures before implementation. Integrate frequently instead of long-lived branches. Do not bypass RLS or substitute demo success claims for a working flow.

## 11. Release and AI contribution record
- Check current contest booklet/portal timing before coding; fresh repository and no prohibited prior-code reuse.
- Include AI tool names and contribution type in README; review all AI-written changes, never commit secrets.
- Freeze known-good commit, check deployment and recorded demo match it, verify submission artifacts before deadline.
- For each change, record document/section, reason, policy/UX/schema/security implications, and test changes. Conflicting docs require explicit resolution before implementation.
