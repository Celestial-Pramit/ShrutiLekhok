# State Machines and Lifecycle Rules

## 1. Design principles

- Keep independent concepts in independent state fields.
- Invitation response, student confirmation, platform verification and authority approval are not the same state.
- A single overall plan status must not hide per-scribe differences.
- Every transition is validated server-side.
- Store timestamps and audit important transitions.
- Preserve history; do not overwrite a replaced scribe row.

## 2. Scribe platform verification

```text
NOT_SUBMITTED
   └── submit evidence ──> PENDING
PENDING
   ├── approve ──────────> VERIFIED
   ├── reject ───────────> REJECTED
   └── request more info ─> NEEDS_MORE_INFO
NEEDS_MORE_INFO
   └── resubmit ─────────> PENDING
REJECTED
   └── permitted appeal/resubmission ─> PENDING
VERIFIED
   └── expiry/revocation/review ──────> NEEDS_MORE_INFO or REJECTED
```

Only authorized admin actions may transition verification. Each transition creates an audit event. Verification does not mean authority approval.

## 3. Invitation lifecycle

```text
INVITED
  ├── scribe accepts ──> ACCEPTED
  ├── scribe declines ─> DECLINED
  ├── student withdraws > WITHDRAWN
  └── expires ─────────> EXPIRED
```

Only the invited scribe can accept/decline. Student can withdraw. A declined/expired/withdrawn invitation cannot be confirmed. A replacement uses a new invitation record.

## 4. Exam-plan scribe association

Keep `invitation_status`, `confirmation_status`, `authority_status` and `availability_status` as separate fields or linked event histories.

Suggested fields:
- `slot`: `PRIMARY` or `BACKUP`
- `invitation_status`: `INVITED`, `ACCEPTED`, `DECLINED`, `WITHDRAWN`, `EXPIRED`
- `confirmation_status`: `NOT_CONFIRMED`, `CONFIRMED`, `CANCELLED`
- `authority_status`: `UNKNOWN`, `PENDING`, `APPROVED`, `REJECTED`
- `authority_source`: null for unknown/unreported; `STUDENT_REPORTED` for MVP reports; `ADMIN_EVIDENCE_REVIEWED` reserved for future only.
- `availability_status`: `UNKNOWN`, `AVAILABLE`, `RECHECK_REQUIRED`, `UNAVAILABLE`.
- `association_status`: `CURRENT`, `REPLACED`, `REMOVED`

### Confirmation transition

Allowed:
- `ACCEPTED` + `NOT_CONFIRMED` -> `CONFIRMED`, if current eligibility, availability and conflict checks pass.
- `CONFIRMED` -> `CANCELLED` if student/scribe cancels under defined rules.
- A cancelled association is not reused; replacement creates a new association.

Not allowed:
- `DECLINED` -> `CONFIRMED`
- `WITHDRAWN` -> `CONFIRMED`
- `EXPIRED` -> `CONFIRMED`
- Confirm if scribe is not platform verified.
- Confirm if an overlapping confirmed commitment exists.

## 5. Authority decision lifecycle

Per scribe association:

```text
UNKNOWN
  └── student reports application submitted / awaiting decision ─> PENDING
PENDING
  ├── student reports approval ─> APPROVED (source=STUDENT_REPORTED)
  └── student reports rejection -> REJECTED (source=STUDENT_REPORTED)
APPROVED or REJECTED
  └── student corrects/reports updated decision -> new event + current status update
```

If independent evidence review is later added, record a separate reviewed source. Do not let admin set official authority approval without a documented basis and explicit product/legal decision.

The authority status belongs to the scribe nomination, not the whole exam plan.

## 6. Timeline phase lifecycle

Recommended phase states:
- `NOT_STARTED`
- `IN_PROGRESS`
- `COMPLETED`
- `NEEDS_REVIEW`
- `BLOCKED` (use sparingly; never block access to the app)

Typical transition:

```text
NOT_STARTED -> IN_PROGRESS -> COMPLETED
                         ^       |
                         |       v
                     NEEDS_REVIEW
```

A phase may be reopened. A completed phase may become `NEEDS_REVIEW` if an upstream fact changes (exam date, scribe replacement, changed form instructions). Manual progress is not proof of external completion.

Each phase record should store:
- `phase_key`
- `phase_definition_version`
- `status`
- `completed_at`
- `completed_by`
- `notes` (non-sensitive)
- checklist item completion state

## 7. Suggested timeline phases

1. `SCRIBE_SELECTION`
2. `MEETING_AND_INFORMATION`
3. `OFFICIAL_FORM_PREPARATION`
4. `APPLICATION_READY`
5. `APPLICATION_SUBMITTED`
6. `AUTHORITY_DECISION`
7. `FINAL_ARRANGEMENTS`
8. `EXAM_READY`

These are product guidance phases, not official government workflow stages. Labels can be revised after user testing.

## 8. Exam plan lifecycle

Avoid a rigid plan enum as the only source of truth. Derive a display summary from underlying data.

Suggested display summary:
- `DRAFT`
- `FINDING_SCRIBES`
- `COORDINATING`
- `APPLICATION_PREPARATION`
- `AWAITING_AUTHORITY`
- `FINAL_PREPARATION`
- `REPORTED_READY`
- `ARCHIVED`

`REPORTED_READY` requires:
- At least one SAME current association is confirmed, authority status `APPROVED` (student-reported) and availability `AVAILABLE`, with no stale recheck or cancellation.
- Required student-managed final checklist items are complete.
- Any required seven-day milestone status is clearly represented.
- The UI explicitly says this is based on student-reported information.

Do not derive `REPORTED_READY` solely from all timeline phases being marked complete.

## 9. Replacements and history

- Never delete a nomination just because a new scribe is invited.
- Mark old association `REPLACED` or `REMOVED`.
- Create new association with new invitation.
- Preserve invitation and authority decision history.
- Warn that a scribe replacement may require an updated application/submission to the authority.
- Do not automatically transfer the old scribe's authority approval to the replacement.

## 10. Concurrency and idempotency

- Confirmation must run in a database transaction or secure SQL function.
- Check overlapping confirmed exam commitments inside the same transaction.
- Enforce unique current slots at database level (partial unique indexes or equivalent).
- Prevent duplicate same-scribe associations in one plan.
- Invitation creation and confirmation endpoints should be idempotent where retries are possible.
- Add tests for two simultaneous confirmation attempts.


## 11. Live timeline and dependent state changes

- Student checklist mutations are idempotent; completing a required phase requires its applicable required items checked. Optional items never block completion.
- `COMPLETED -> NEEDS_REVIEW` on material upstream change; retain completion history, but exclude review-required items from progress numerator until student reconfirms them. `NEEDS_REVIEW -> IN_PROGRESS -> COMPLETED` manually.
- Date changed: lock plan and all affected commitments, calculate new intervals, flag `RECHECK_REQUIRED`; existing contacts remain available only while confirmed/current, no new commitment until mutually reconfirmed. Old commitments are retained until reconfirmed or released explicitly. Reconfirm atomically replaces intervals; conflicts leave recheck required.
- Cancellation: mark confirmation `CANCELLED`, association `REMOVED` or `REPLACED`; release commitments; readiness recomputed; retain authority event history; revoke future contact retrieval.
- Student-reported authority decision correction requires explicit action, note and event; no changing authority field from a checklist. Unknown to approved/rejected may be directly reported when delayed reporting is legitimate, recording the event and source without fabricating a prior pending event.
- Invite hard checks at send/accept/confirm; expired unresponded invitation becomes `EXPIRED`; expiry/retry does not create a second current slot.
- Declined/expired/withdrawn association can be retired so replacement can occupy slot; current-history slot constraints remain transactional.

## 12. Assistant and heatmap states

Assistant request: IDLE -> LOADING -> ANSWER or SAFE_ABSTENTION or FALLBACK or ERROR. No assistant response changes domain states. Sources must be validated before display. Heatmap snapshot: DRAFT -> PRIVACY_CHECKED -> PUBLISHED -> SUPERSEDED, or REJECTED. Publishing cannot return unsuppressed rows; UI handles no-data and stale snapshots.
