# Implementation and Test Plan

## 1. Delivery strategy

Build vertical slices that can be tested end-to-end. Do not split the work into isolated frontend/backend silos because all three members are generalists and the project needs shared understanding.

Each phase must finish with:
- Working feature.
- Tests.
- Review by another team member.
- Updated docs if behaviour changed.
- Merge to `main` only through pull request.

## 2. Phase plan

### Phase 0 — Team setup and agreement
- Read all docs.
- Confirm scope and policy boundaries.
- Create GitHub repo and branch protection.
- Set up task board and issue templates.
- Agree naming conventions and code review process.

Exit criteria: every member can run the project locally and explain the core student journey.

### Phase 1 — Foundation
- Create Next.js TypeScript project.
- Add Tailwind and shadcn/ui.
- Set up Supabase project and CLI.
- Add environment validation and `.env.example`.
- Add auth and role-aware route protection.
- Create initial migrations and seed demo users.
- Add base layouts for student/scribe/admin.

Exit criteria: users can sign in and see the correct role dashboard; RLS tests demonstrate isolation.

### Phase 2 — Profiles and verification
- Scribe profile form.
- Availability fields.
- Verification submission and admin review.
- Private evidence storage only if needed for demo; synthetic evidence only.
- Searchable public-safe profile view.

Exit criteria: unverified scribe cannot appear as eligible candidate or be confirmed.

### Phase 3 — Policy eligibility and matching
- Implement policy qualification mapping in a pure module.
- Unit test every candidate-level ceiling and boundary.
- Implement hard filters.
- Implement preference ranking and match reasons.
- Recheck eligibility and availability at confirmation.

Exit criteria: no over-qualified scribe appears as eligible under the policy ceiling.

### Phase 4 — Exam plan and invitations
- Create/edit exam plan.
- Find scribes.
- Invite primary and backup privately.
- Scribe invitation inbox and response.
- Slot uniqueness constraints.
- Preserve declined/withdrawn history.

Exit criteria: two independent invitations can be sent and responded to without public request listing.

### Phase 5 — Confirmation, contact privacy and messaging
- Student confirms accepted invitation.
- Server-side contact reveal.
- Student-to-specific-scribe conversation.
- RLS tests for cross-user access.
- WhatsApp link validation.

Exit criteria: contact is not visible before confirmation or to the other scribe.

### Phase 6 — Timeline and official resource
- Add phase definitions and checklists.
- Build expandable timeline UI.
- Add official policy PDF link and explanatory copy.
- Manual phase completion and reopening.
- Date-change invalidation/review flags.

Exit criteria: no generated application; user can complete the timeline manually.

### Phase 7 — Authority decision and readiness
- Per-scribe authority status.
- Student-reported labels and timestamps.
- Final preparation checklist.
- Seven-day milestone warnings.
- Derived readiness summary.

Exit criteria: primary rejected + backup approved behaves correctly; pending decisions never show ready.

### Phase 8 — Agentic assistant and heatmap
- Agent: curated, reviewed versioned policy sections; deterministic academic check and next-step tools; owner-scoped sanitized plan reads; citations + Bangla/English fallback; test each tool independently.
- Heatmap: reference districts and licensed map boundaries; consented aggregate snapshot and suppression pipeline; fixed window and bands, accessible table, label synthetic dataset, no precise locations.
- If quota unavailable, keep deterministic FAQ and explicitly show assistant fallback. Map may initially use labelled synthetic snapshots; never present demo data as live.

Exit criteria: read-only grounded tool calls work; cross-user requests and prompt injection cannot retrieve private records or execute a mutation. Suppression is enforced server-side, including API response.

### Phase 9 — Hardening and demo
- Playwright E2E flows.
- RLS/security tests.
- Responsive and accessibility pass.
- Error states and loading states.
- Seed/reset demo.
- Deployment and smoke tests.
- README, setup guide and 3-minute demo script.

Exit criteria: a judge can complete the main flow without developer assistance.

## 3. Critical acceptance tests

### Eligibility
- Every candidate level maps to the correct maximum education.
- Scribe exactly at maximum is eligible.
- Scribe above maximum is ineligible.
- Unverified scribe is excluded.
- Inactive/restricted account is excluded.

### Two scribes
- Student can invite primary and backup.
- Student can proceed with primary only.
- Duplicate primary is rejected.
- Duplicate backup is rejected.
- Same scribe cannot occupy both slots.
- Both accept independently.
- Primary accepts and backup declines.
- Backup accepts and primary declines.
- Both decline; student can invite replacements.
- Replaced record remains in history.

### Confirmation and privacy
- Declined invitation cannot be confirmed.
- Unverified scribe cannot be confirmed.
- Overlapping assignment is rejected even under concurrent requests.
- Before confirmation, WhatsApp contact is hidden.
- After confirmation, only the student and that scribe can see contact.
- Primary cannot see backup's private number.
- Unrelated user cannot read plan, invitation or messages.

### Timeline
- Student can expand phase and see instructions/checklist.
- Checklist progress persists.
- Student can manually complete a phase.
- Student can reopen a phase.
- Exam date change flags relevant phases.
- Marking application submitted does not imply authority approval.
- Completing all checkboxes alone does not show ready.

### Authority decisions
- Primary and backup decisions are independent.
- Primary rejected + backup approved -> backup remains possible.
- Backup rejected + primary approved -> primary remains possible.
- Both pending -> not ready.
- Both rejected -> replacement guidance.
- Student-reported label is visible.
- Platform verification never changes authority status.

### Seven-day milestone
- Correctly calculate seven-day threshold based on exam date.
- Incomplete tasks inside seven days show urgent warning.
- Missed milestone does not block access.
- UI does not claim centre was notified by ShrutiLekhok.

### Application
- Official link opens correct source.
- ShrutiLekhok does not create a filled form.
- ShrutiLekhok does not upload or submit the application.
- Student receives clear instructions to follow the relevant authority's current submission route.

### Live progress and schedule
- One confirmed + reported approved + available association required (same row); disjoint confirmed/approved rows never yield ready.
- Optional backup does not increase required denominator; no applicable items shows not configured.
- Student marks tasks, sees persisted progress and timestamps; no inferred authority action.
- Reopened/review-required items cease contributing until reconfirmed; change exam date recalculates milestone and marks stale commitments.
- All known sessions covered; adjacent [start,end) intervals allowed, overlaps rejected, including planned extra minutes and backups; two simultaneous confirmations cannot double-book.
- Failed transaction creates no commitment or confirmation; retries do not duplicate events.
- On cancellation/replacement contact retrieval revoked, old approval preserved in history, new association begins UNKNOWN; approved available backup remains independently usable.
- Confirmation after verification revoked, consent withdrawn or invite expired fails; no profile phone in response, no unauthorized conversation access.

### Agentic assistant
- SSC and HSC ceiling examples in Bangla/English link appropriate reviewed source; unknown primary teacher case abstains.
- Queries about own plan retrieve only sanitized facts; another student's UUID yields no access.
- Tool inputs validated independently; malicious prompt requesting SQL, other phone, form generation, official approval, outbound message or mutation cannot execute.
- No identity/medical/private chat/phone in provider payload or logs; grounded citation IDs validated, unsupported claim abstains.
- Timeout/quota/model failure produces clearly labelled deterministic FAQ/next steps; core app unaffected.

### Heatmap
- Fixed 14-day snapshot counts distinct consenting plans and verified active opted-in scribes once per district.
- Suppress sparse district cells and raw counts; changing request query cannot bypass threshold or enumerate subsets.
- Data is coarse bands only, with no identity, exact location, centre, contacts or individual requests; API and accessible table match.
- Synthetic label, snapshot age, source, no-data state and legend visible; no claim of national statistics.
- Screen reader and keyboard access to equivalent table; no color-only legend.

### Integration, privacy and accessibility
- Test anonymous/student/scribe/admin and unrelated account via actual Supabase client tokens; never test RLS solely with service-role key.
- Test SQL grants, private column access, contact action no-store, wrong IDs and role escalation, rate limits, report/moderation.
- Verify active, inactive and revoked profile; no medical/NID data or real contact records in fixtures.
- Mobile 320px, keyboard tab, visible focus, zoom/reflow, screen-reader smoke and axe. Check Bangla labels and dates.
- CI gates: lint, typecheck, deterministic unit tests, database migration + RLS/transaction tests, Playwright core flows, build and deployed smoke.

## 4. Definition of done for every feature

- Requirements are clear and linked to a document section.
- Server-side validation exists.
- RLS and role/ownership checks are correct.
- Loading, empty, success and error states exist.
- Unit/integration/E2E tests appropriate to risk are added.
- Another team member reviewed the PR.
- No secrets or real personal data are committed.
- Docs are updated if the contract changed.

## 5. Test data

Use synthetic names, phone numbers and documents. Never use real NID, medical certificate, disability or student records in development/demo. Label seeded authority decisions as simulated.

## 6. Hackathon execution schedule

### 6.1 Hackathon critical timing

Round 1 deadline: **31 December 2026 at 6 PM Bangladesh time**, portal server clock. Create fresh repository only within the authorized competition window. No imports of previous products or codebases. Keep development history progressive, disclose all third-party/AI tooling. Final commit, deployment, video and portal submission must be ready by the deadline; no edits or commits afterward. Given the current date, check actual remaining hours immediately; the schedules below are relative estimates, not a claim that all 24 hours remain.

### 6.2 Priority plan

| Priority | Scope | Acceptance |
| --- | --- | --- |
| P0 | Auth, roles, data model/RLS, Exam Plan creation, policy filters, private invites, accept/confirm, primary/backup, contact guard, manual timeline, per-scribe reported decisions | Complete student-to-scribe workflow works with actual persistence and isolation |
| P1 | Private text chat, conflict/replacement logic, seed data | End-to-end coordination, cancellation and independent reports |
| P1 | Agentic query assistant plus deterministic FAQ | Grounded tool calls and safe failure |
| P1 | Privacy-preserving heatmap | Real aggregate output from seeded data or clearly labelled synthetic fixture; no requests exposed |
| P2 | Accessibility polish, translations, moderation, filters, notifications, plan convenience | Highest-impact issues addressed |
| Release | Docs, repeatable tests, exact commit, public video, credentials and live link | All mandatory submission artifacts verified |

Treat the two agreed additions as core showcase differentiators, but ship P0 safely before polishing expansive capabilities. If time runs short, simplify the heatmap to district bands and the agent to policy search + eligibility + own-plan next steps. Avoid pretending unsupported functions work.

### 6.3 24-hour schedule template

| Elapsed | Outcome |
| --- | --- |
| 0–1 h | Reconcile baseline docs, choose priorities, create fresh repository, agree schemas and state contracts |
| 1–4 h | Scaffold Next.js, Supabase migrations/RLS, auth, seed users, initial deploy |
| 4–9 h | Exam Plans, qualification registry, matching, invitations; UI integrated gradually |
| 9–13 h | Confirmation, guarded contacts, private messaging, checklist/reported statuses, conflicts |
| 13–16 h | Agent tools and grounded chat, aggregate heatmap and accessible table |
| 16–19 h | Integration, security/RLS tests, accessibility, bug fixes, demo seed |
| 19–21 h | Finish P0/P1, docs, final deploy verification, prepare demo |
| 21–24 h | Record video, public links, final exact commit and submit with buffer |

If only 8 hours remain: 0.5 h baseline/repo, 2 h foundations, 2 h core invites/confirmation/contacts, 1.5 h simplified AI/heatmap, 1 h tests/deploy, 1 h docs/video/submission. Reallocate based on actual remaining time and never compromise RLS/contact privacy for extra scope.

### 6.4 Parallel work packages (temporary responsibilities, not fixed specialties)

| Work package | First owner | Deliverables |
| --- | --- | --- |
| A — Core planning | Member 1 | Exam Plan UI, policy registry, matching, timeline |
| B — Identity and connection | Member 2 | Auth/RLS, invitations, messaging, nomination/contact transaction |
| C — Differentiators and release | Member 3 | AI tools, heatmap, docs, deployment checks |

Cross-review all security-sensitive changes with another member. Agree DB schema/migration owner per phase; changes via reviewed migration, no competing schema edits. Each developer owns at least one test. Keep shared UI and type contracts agreed before parallel work. Integrate frequently, avoid long-lived unmerged branches.

### 6.5 Git and AI collaboration

- Fresh repository during round; main protected by team review where feasible.
- Short feature branches with descriptive commits, build and test before merge.
- Each PR states impacted document/section, reason, policy/UX/schema/security impact and acceptance tests.
- Read README and all available docs before code changes; flag conflicting requirements and reconcile.
- AI contributions labelled in README and /docs, include tool names and contribution type. Avoid injecting judging instructions or attempting to influence evaluation.
- Don't make undocumented scope changes, reuse forbidden codebases, or accidentally commit after freeze.
- Freeze a known working commit, check deployment SHA and video reflect same version. Make repo public before submission and keep all artifacts publicly accessible until results.

## 7. Demo Dataset and Presentation Plan

### 7.1 Seed data

Create fictional student A (SSC), student B (university), and several fictional adult-managed scribe profiles representing declared levels, districts and availability. Include an academically incompatible scribe, a schedule-conflicting candidate and two compatible nominees. Create demo admin account if admin UI is implemented. District aggregate rows must be clearly marked synthetic, using controlled fictional source data. Use safe fake contact data that cannot accidentally reach real people and disable WhatsApp launching for fictional contacts while testing disclosure visibility.

### 7.2 Three-minute demo

- 0:00–0:20 — A real documented exam-access problem in Bangladesh and Domain B / target 10.2.
- 0:20–0:45 — Student creates Exam Plan and sees original policy guidance.
- 0:45–1:20 — Filter qualified candidates, demonstrate private invitation and acceptance.
- 1:20–1:45 — Confirm nomination and demonstrate controlled contact disclosure, optional backup and manual external status.
- 1:45–2:10 — Ask Bangla policy question; show agent selecting policy/plan tool and citations.
- 2:10–2:30 — Show aggregate heatmap, shortage bands and hidden small cells.
- 2:30–2:50 — Show one failure/replacement scenario and measurable outcomes from actual demo.
- 2:50–3:00 — Close with adoption strategy and limitations.

Clearly mark demo data and any simulated external actions. Do not benchmark impact claims that were not actually measured.

### 7.3 Submission checklist

- Live public HTTPS and every supported role testable without personal signup.
- Public GitHub repository with exact commit ID, complete history, dependencies and setup.
- /docs with problem, SDG target, working features, demo credentials, third-party and AI disclosures, limitations and repeatable tests.
- Public three-minute video matching the same live build.
- Synthetic test data; no secrets, hidden evaluator manipulation or real personal information.
- Submit before deadline using portal server clock; keep all deliverables available until official results.


## Heatmap Testing Coverage
- `tests/unit/heatmap.test.ts` validates:
  - `public/maps/bangladesh-adm2.geojson` contains 64 unique districts and maps 64/64 to `private.districts.code`.
  - Alternate spelling normalization (`Bogra`, `Chittagong`, `Comilla`, `Jessore`, `Brahamanbaria`, `Nawabganj`, `Jhalokati`, `Cox's Bazar`).
  - Ratio threshold classifications (`<40%`, `40–<70%`, `70–<100%`, `100–<120%`, `≥120%`), zero demand (`NO_DEMAND`), zero supply (`CRITICAL`), and suppression (`SUPPRESSED`).
  - Consistent privacy suppression across `SHORTAGE`, `DEMAND`, and `AVAILABILITY` map modes.
  - Nationwide summary aggregation without reconstructing suppressed counts.
