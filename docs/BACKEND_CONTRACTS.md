# Backend Integration Contracts (UI & DB Owner Handoff)

All Server Actions return a unified `ActionResult<T>` from `lib/supabase/types-contract.ts`:

```ts
export type ActionResult<T> =
  | { ok: true; data: T; error?: never }
  | { ok: false; data?: never; error: { code: string; message: string } };
```

All actions verify the caller via `requireActionProfile()` (`lib/auth/session.ts`) using a session-scoped Supabase client (`getUser()`, never `getSession()`, never `service_role`). Database authorization remains enforced inside PostgreSQL RPCs and RLS.

## Error Codes
| Code | Meaning |
|---|---|
| `NOT_CONFIGURED` | Supabase env vars missing |
| `UNAUTHENTICATED` | No verified active session |
| `FORBIDDEN` | Wrong role, inactive account, or access denied (`42501`) |
| `NOT_FOUND` | Record missing or unavailable (`PGRST116`) |
| `VALIDATION_ERROR` | Zod or SQL constraint check failed (`23514`, `22P02`) |
| `CONFLICT` | Duplicate slot/record or invalid state transition (`23505`) |
| `SCHEDULE_CONFLICT` | Overlapping confirmed session (`23P01`) |
| `RATE_LIMITED` | Per-minute RPC throttle exceeded (`PT429`) |
| `NOT_IMPLEMENTED` | Action stubbed pending migration `007+` RPC confirmation |
| `INTERNAL_ERROR` | Safe fallback without SQL/internal leaks |

---

## 1. Live Actions Ready for UI Integration (migrations 001–006)

| File | Action | Caller | Backing RPC |
|---|---|---|---|
| `app/auth/actions.ts` | `signIn(formData)` | Public | Supabase Auth + `profiles` |
| `app/auth/actions.ts` | `signUp(formData)` | Public | Supabase Auth (`STUDENT`/`SCRIBE` only) |
| `app/auth/actions.ts` | `signOut()` | Signed-in | Supabase Auth (`scope: "local"`) |
| `app/actions/contact.ts` | `setMyContact({ phone, allowReveal })` | Active user | `public.set_contact` |
| `app/actions/contact.ts` | `revealConfirmedContact({ nominationId })` | Confirmed pair | `public.reveal_contact` (`noStore()`, blocks synthetic demo `wa.me` URLs) |
| `app/actions/nominations.ts` | `findEligibleScribes({ planId, requestedSlot })` | `STUDENT` | `public.find_scribes` |
| `app/actions/nominations.ts` | `inviteScribe({ planId, scribeId, requestedSlot, expiry? })` | `STUDENT` | `public.invite_scribe` |
| `app/actions/nominations.ts` | `performNominationAction({ nominationId, op })` | Pair | `public.nomination_action` |
| `app/actions/reporting.ts` | `reportAuthorityDecision({ nominationId, decision, reason? })` | `STUDENT` | `public.report_decision` |
| `app/actions/reporting.ts` | `getPlanProgress({ planId })` | `STUDENT` | `public.plan_progress` |
| `app/actions/reporting.ts` | `reportScribeHelp({ planId, nominationId })` | `STUDENT` | `public.report_help` |
| `app/actions/reporting.ts` | `getMyImpact()` | `SCRIBE` | `public.my_impact` |
| `app/actions/admin.ts` | `reviewScribeVerification({ reviewId, outcome })` | `ADMIN` | `public.review_scribe` |
| `app/api/heatmap/route.ts` | `GET /api/heatmap` | Public / Anon | `public.district_bands` |

### Synthetic Demo Phone Guard
`buildWhatsAppUrl()` in `lib/validation/rpc.ts` blocks reserved synthetic demo numbers matching `/^\+8801[3-9]00000\d{3}$/` from returning a `wa.me` URL (`whatsappUrl: null`) while still returning the normalized phone for visibility testing.

---

## 2. Phase 2–4 Actions Pending Migration `007+` RPC Confirmation

These actions already enforce auth and Zod validation (`lib/validation/{scribe,exam-plan,inbox}.ts`) and return `NOT_IMPLEMENTED` until the DB owner confirms the exact RPC signatures below:

### Scribe Profile, Availability & Verification (`app/actions/scribe.ts`)
- `getMyScribeProfile()` → proposed `public.get_my_scribe_profile()`
- `upsertMyScribeProfile(input)` → proposed `public.upsert_scribe_profile(...)` (reset verification if `education_level` changes)
- `listMyAvailabilityWindows()` → proposed `public.list_my_availability()`
- `addAvailabilityWindow(input)` → proposed `public.add_availability_window(district_code, start_at, end_at)`
- `deleteAvailabilityWindow({ windowId })` → proposed `public.delete_availability_window(window_id)`
- `submitVerificationRequest(input)` → proposed `public.submit_verification(verification_type, note)`
- `listVerificationQueue()` → proposed `public.list_verification_queue()` (`ADMIN` only)

### Exam Plans & Sessions (`app/actions/plans.ts`)
- `listMyExamPlans()` → proposed `public.list_my_exam_plans()`
- `getExamPlanById(planId)` → proposed `public.get_exam_plan(plan_id)`
- `createExamPlan(input)` → proposed `public.create_exam_plan(...)`
- `updateExamPlan(input)` → proposed `public.update_exam_plan(...)`
- `upsertExamSession(input)` → proposed `public.upsert_exam_session(...)` (triggers schedule invalidation + `RECHECK_REQUIRED`)

### Invitation Inbox & Nominations (`app/actions/inbox.ts`)
- `listMyNominations({ planId?, includeHistory? })` → proposed `public.list_my_nominations(plan_id, include_history)`
  - Never returns peer phone numbers; returns `canRevealContact: boolean` only.

### Reference Data Needed (Migrations `007+`)
- `private.districts` populated + read RPC `public.list_districts()`
- `private.policy_versions` reviewed/activated (`active = true`, `reviewed_at is not null`)
- `get_my_contact()` (own normalized phone + consent boolean)
- Synthetic demo accounts for `STUDENT`, `SCRIBE`, and `ADMIN` for live integration testing
