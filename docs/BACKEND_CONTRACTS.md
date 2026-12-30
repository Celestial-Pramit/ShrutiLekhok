# Backend Integration Contracts (UI Handoff)

All Server Actions return `ActionResult<T>` from `lib/supabase/types-contract.ts` using session-scoped `SupabaseClient<Database>` clients (`lib/supabase/rpc.ts`) validated against `lib/supabase/rpc-contracts.ts` and `lib/supabase/database.types.ts`.

For the authoritative deployed SQL RPC reference (migrations `007–011`), see **[RPC_007_011.md](RPC_007_011.md)**.

## Live Actions Ready for UI Integration (All 34 RPCs Wired)

| File | Action | Caller | Backing RPC |
|---|---|---|---|
| `app/auth/actions.ts` | `signIn`, `signUp`, `signOut` | Public / Signed-in | Supabase Auth + `profiles` |
| `app/actions/reference.ts` | `getDistricts()` | Signed-in | `get_districts` |
| `app/actions/contact.ts` | `getMyContact()`, `setMyContact(...)`, `revealConfirmedContact(...)` | Active / Pair | `get_my_contact`, `set_contact`, `reveal_contact` |
| `app/actions/scribe.ts` | `getMyScribeProfile()`, `upsertMyScribeProfile(...)` | `SCRIBE` | `get_my_scribe_profile`, `upsert_scribe_profile` |
| `app/actions/scribe.ts` | `listMyAvailabilityWindows()`, `addAvailabilityWindow(...)`, `updateAvailabilityWindow(...)`, `deleteAvailabilityWindow(...)` | `SCRIBE` | `get_my_availability`, `add_availability`, `update_availability`, `remove_availability` |
| `app/actions/scribe.ts` | `submitVerificationRequest()`, `getMyVerificationStatus()` | `SCRIBE` | `submit_verification`, `get_my_verification_status` |
| `app/actions/scribe.ts` | `listVerificationQueue()` | `ADMIN` | `get_verification_queue` |
| `app/actions/admin.ts` | `reviewScribeVerification(...)` | `ADMIN` | `review_scribe` |
| `app/actions/plans.ts` | `listMyExamPlans()`, `getExamPlanById(...)`, `createExamPlan(...)`, `updateExamPlan(...)`, `archiveExamPlan(...)` | `STUDENT` | `get_my_exam_plans`, `get_exam_plan`, `create_exam_plan`, `update_exam_plan`, `archive_exam_plan` |
| `app/actions/plans.ts` | `upsertExamSession(...)`, `removeExamSession(...)` | `STUDENT` | `upsert_exam_session`, `remove_exam_session` |
| `app/actions/nominations.ts` | `findEligibleScribes(...)`, `inviteScribe(...)`, `performNominationAction(...)` | `STUDENT` / Pair | `find_scribes`, `invite_scribe`, `nomination_action` |
| `app/actions/inbox.ts` | `listMyInvitations(...)`, `listPlanNominations(...)`, `getInvitationDetails(...)`, `expirePlanInvitations(...)`, `replaceNominatedScribe(...)` | `SCRIBE` / `STUDENT` / Pair | `get_my_invitations`, `get_plan_nominations`, `get_invitation_details`, `expire_invitations`, `replace_scribe` |
| `app/actions/reporting.ts` | `reportAuthorityDecision(...)`, `getPlanProgress(...)`, `reportScribeHelp(...)`, `getMyImpact()` | `STUDENT` / `SCRIBE` | `report_decision`, `plan_progress`, `report_help`, `my_impact` |
| `app/api/heatmap/route.ts` | `GET /api/heatmap` | Public / Anon | `district_bands` |

## Security Notes
- `revealConfirmedContact()` uses `unstable_noStore()` and blocks reserved synthetic demo numbers (`/^\+8801[3-9]00000\d{3}$/`) from producing `wa.me` links.
- Scribe inbox DTOs (`ScribeInvitationItem`) intentionally omit student identity, plan ID, custom exam name, and location.
- Public profile labels reject obvious phone numbers and URLs.
- Error mapping (`lib/supabase/errors.ts`) maps `42501`, `PT429`, `23P01`, `PT409`, `55P03`, `40P01`, `23505`, `22023`, `23514`, `22P02`, `P0002`, and `PGRST116` without exposing SQL internals.
