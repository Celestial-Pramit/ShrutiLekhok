# ShrutiLekhok database handoff

Migrations 001–016 are applied to the hackathon project. The [profile and planning contracts](RPC_007_011.md) and [coordination contracts and demo checks](RPC_012_016.md) supersede the initial design notes below. Authenticated RPC checks cover the demo backend. Full browser workflows depend on the app integration. Do not run against another populated project without a backfill plan.

## Phase 1 handoff

1. The database owner applies 20261230190000_identity.sql first. It can stand alone. Keep private outside the exposed Data API schemas. Use a trusted migration owner with permission to create the signup trigger and run the restricted functions. No API role should own tables or functions.
2. The setup owner registers through Supabase Auth with display_name and role in signup metadata. Only an exact SCRIBE request selects that role. Every other value creates a STUDENT. Later metadata edits have no authority. Provision demo admins only through trusted database administration against the correct synthetic UUID. Never give the app a database owner's credentials.
3. Read public.profiles by the verified session ID. Map display_name to displayName. Reject missing and non-ACTIVE accounts. Only display_name is directly editable. Use the user's session for RPCs. A publishable key alone grants no profile access.
4. The UI owner receives id, displayName and role. Keep private contacts out of page props, logs and caches. Send contact reads through an uncached server action. Browser users can also invoke granted RPCs with their own token, so database checks must stand independently.
5. Apply 0100 through 0500 in filename order for the rest. Regenerate TypeScript definitions from public after migration. Never change an already shared migration.

## Relationship map

```mermaid
erDiagram
 AUTH_USERS ||--|| PROFILES : provisions
 PROFILES ||--o| PRIVATE_CONTACTS : consents
 PROFILES ||--o| SCRIBE_PROFILES : volunteers
 SCRIBE_PROFILES ||--o{ VERIFICATIONS : requests
 SCRIBE_PROFILES ||--o{ AVAILABILITY_WINDOWS : declares
 PROFILES ||--o{ EXAM_PLANS : owns
 DISTRICTS ||--o{ EXAM_PLANS : groups
 DISTRICTS ||--o{ AVAILABILITY_WINDOWS : covers
 POLICY_VERSIONS ||--o{ POLICY_SECTIONS : cites
 POLICY_VERSIONS ||--o{ CEILINGS : defines
 EDUCATION_LEVELS ||--o{ CEILINGS : limits
 CEILINGS ||--o{ EXAM_PLANS : applies
 EXAM_PLANS ||--o{ EXAM_SESSIONS : schedules
 EXAM_PLANS ||--o{ EXAM_PLAN_SCRIBES : nominates
 SCRIBE_PROFILES ||--o{ EXAM_PLAN_SCRIBES : receives
 EXAM_PLAN_SCRIBES ||--|| INVITATIONS : responds
 EXAM_PLAN_SCRIBES ||--o{ COMMITMENT_SLOTS : reserves
 EXAM_SESSIONS ||--o{ COMMITMENT_SLOTS : spans
 EXAM_PLAN_SCRIBES ||--|| CONVERSATIONS : scopes
 CONVERSATIONS ||--o{ MESSAGES : contains
 MESSAGES o|--o{ REPORTS : flagged
 EXAM_PLAN_SCRIBES ||--o{ AUTHORITY_DECISION_EVENTS : records
 EXAM_PLAN_SCRIBES ||--o{ SCRIBE_HELP_REPORTS : credits
 EXAM_PLANS ||--o{ TIMELINE_PHASES : guides
 TIMELINE_PHASES ||--o{ TIMELINE_CHECKLIST_ITEMS : tracks
 PROFILES ||--o{ AUDIT_EVENTS : acts
 PROFILES ||--o{ REQUEST_LIMITS : limits
 PROFILES ||--o{ NOTIFICATIONS : receives
 HEATMAP_SNAPSHOTS ||--o{ HEATMAP_DISTRICT_BANDS : publishes
 DISTRICTS ||--o{ HEATMAP_DISTRICT_BANDS : summarizes
```

## Access model and RPC contracts

All domain tables except profiles are in private. Direct authenticated and anonymous access is denied by schema permissions, grants and RLS without permissive policies. Definer functions run with owner privileges and an empty search path. They explicitly check the caller, role and relationship. Do not expose private helper functions. A service key bypasses RLS and must never be used for ordinary user requests.

| Caller | Public operation | Scope |
|---|---|---|
| Active account | set_contact(phone, allow_reveal) | Own normalized +880 mobile number and consent |
| Student | find_scribes(plan, requested_slot) | First 50 eligible profiles for an owned plan |
| Student | invite_scribe(plan, scribe, requested_slot, expiry) | Returns association UUID. Expiry is optional and applies before acceptance |
| Pair | nomination_action(nomination, op) | Scribe ACCEPT, DECLINE or RECHECK. Student CONFIRM. Either participant CANCEL |
| Pair | reveal_contact(nomination) | Other party only while both consent and current confirmation remains valid |
| Admin | review_scribe(review_id, outcome) | Pending platform verification only |
| Student | report_decision(nomination, decision, reason) | Student-reported event. Corrections of final decisions need a reason |
| Student | plan_progress(plan) | Required item counts, Dhaka milestone date, qualified readiness. Zero required means unconfigured |
| Student | report_help(plan, nomination) | Credit or correct. Explicit null withdraws |
| Scribe | my_impact() | Own distinct student count and highest badge |
| Anyone | district_bands() | Only published coarse snapshot rows |

Each invitation stores the response once. Its association stores confirmation, availability and authority separately. One private conversation derives its two participants through the association. No participant roster writes. Use one row per session, including full-day Dhaka intervals for date-only exams. Commitments use exclusive ends including extra time. A schedule change retains prior reservations pending scribe RECHECK and student CONFIRM. Edit existing booked session rows in place. Preserve removed sessions through a future versioning migration before supporting deletion of booked dates.

## My Impact

Proposed rule for the MVP assumes one assisting scribe across the plan. The owner chooses who served after the last session including extra time. The scribe must have been confirmed by the first session, remain available and have student-reported approval. A partial unique index permits one active credit per plan. Retrying the same credit is harmless. Changing the credited scribe revokes the prior report in the same transaction. Losing reported approval revokes the credit. Count distinct student accounts across active reports. This is self-reported activity and does not establish independently verified attendance.

Suggested badges at 1, 5, 10, 25, 50 and 100 students are First Contribution, Helping Hand, Voice Champion, Inclusion Advocate, Community Hero and Beacon of Hope. The database derives them without writable totals. At zero hide sharing. The UI can render a PNG locally with count, badge, “Based on student reports”, the demo label for synthetic data, ShrutiLekhok and “Every Voice Deserves to Be Written.” Avoid student names, photos, locations, dates, identifiers and public lookup links. Sharing requires a deliberate user action. No leaderboard or ranking effect.

## Decisions and remaining integration

The proposed per-account limits per calendar minute are 5 contact opt-ins, 10 invites or help changes, 15 contact reads or decision changes, and 30 searches, nomination actions or reviews, each counted separately. Consent withdrawal remains available. SQL counters roll back on failed transactions, so add gateway limits for failed attempts and configure Supabase Auth limits separately.

- The policy mapping is a draft from the project documents. It starts inactive. The teacher exception has no numeric ceiling. Review policy applicability, education equivalence, citations and official notices before activation. Load verified districts and reviewed Bangla/English policy text separately. The assistant should receive only reviewed excerpts and sanitized owner summaries.
- The heatmap owner runs private.build_snapshot with SYNTHETIC or CONSENTED in the appropriate isolated environment. It groups the upcoming 14 Dhaka calendar days, counts distinct unresolved plans and opted-in available scribes, and hides both metrics when either has 1–4 contributors. Multiple plans from one student do not bypass suppression. Review zeros, snapshot differences and source labels before atomically superseding the old published row and publishing the checked snapshot. Do not grant build or publish to app users.
- Verification assumes in-person review. No application file, medical record, NID or evidence upload is needed. Add a retention and deletion process before real users. Profile deletion is deliberately restricted while references exist.
- Later phases still need narrow operations for plan/session and profile editing, schedule history, availability, review submission, inbox, expired invite retirement, atomic replacement, timeline writes, messaging, moderation, notification reads and assistant tools. These tables stay inaccessible until their operations are added. Never open broad table grants to unblock the UI.
- For later writes, lock the plan before changing commitments, invalidate affected checklists and availability on relevant edits, and reset verification on education changes. Enforce participant checks and pre-confirmation contact filtering in message writes. Review display names and discovery fields for contact leaks. A free-text filter cannot guarantee secrecy.
- Before enabling the public demo, implement request throttling including direct RPC access, input validation, session checks, secure secrets, synthetic seed/reset, restricted admin access and deployment logging without sensitive values. The SQL alone does not implement these application and operational controls. Validate the access matrix, overlapping confirmations, correction history and suppression against the acceptance plan before release.


## Migration 022 — In-App Notifications & Read State (Branch `feat/judge-ready-finalization`)
- Reuses existing `private.notifications` (adds `title`, `body`, `href`, `dedupe_key`) and `private.messages.read_at`.
- Transactional triggers: `trg_notify_invitation`, `trg_notify_nomination`, `trg_notify_message`, `trg_notify_verification`, `trg_notify_schedule`.
- Owner-scoped `SECURITY DEFINER` RPCs (`search_path=''`, `authenticated`-only):
  - `public.get_notifications(page_limit, page_offset)`
  - `public.get_unread_counts()` → `{ notifications, messages, by_thread }`
  - `public.mark_notification_read(notification_id)`
  - `public.mark_all_notifications_read()`
  - `public.mark_thread_read(thread_id)`
- Note: **Unapplied to shared Supabase** until reviewed and pushed via `supabase db push`.
