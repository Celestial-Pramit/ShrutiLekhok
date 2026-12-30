# Backend Integration Contracts (UI Handoff)

All Server Actions return `ActionResult<T>` from `lib/supabase/types-contract.ts` using session-scoped `SupabaseClient<Database>` clients (`lib/supabase/rpc.ts` & `lib/supabase/coordination-rpc.ts`) validated against `lib/supabase/database.types.ts`, `lib/supabase/rpc-contracts.ts`, and `lib/supabase/coordination-contracts.ts`.

For the authoritative deployed SQL RPC references, see **[RPC_007_011.md](RPC_007_011.md)**, **[RPC_012_016.md](RPC_012_016.md)**, and **[RPC_017.md](RPC_017.md)**.

## Live Actions & Routes Ready for UI Integration (All 57 RPCs Synchronized)

| File | Exports | Caller | Backing RPC(s) |
|---|---|---|---|
| `app/auth/actions.ts` | `signIn`, `signUp`, `signOut` | Public / Signed-in | Supabase Auth + `profiles` |
| `app/actions/reference.ts` | `getDistricts()` | Signed-in | `get_districts` |
| `app/actions/contact.ts` | `getMyContact()`, `setMyContact(...)`, `revealConfirmedContact(...)` | Active / Pair | `get_my_contact`, `set_contact`, `reveal_contact` |
| `app/actions/scribe.ts` | `getMyScribeProfile()`, `upsertMyScribeProfile(...)` | `SCRIBE` | `get_my_scribe_profile`, `upsert_scribe_profile` |
| `app/actions/scribe.ts` | `listMyAvailabilityWindows()`, `addAvailabilityWindow(...)`, `updateAvailabilityWindow(...)`, `deleteAvailabilityWindow(...)` | `SCRIBE` | `get_my_availability`, `add_availability`, `update_availability`, `remove_availability` |
| `app/actions/scribe.ts` | `submitVerificationRequest()`, `getMyVerificationStatus()`, `listVerificationQueue()` | `SCRIBE` / `ADMIN` | `submit_verification`, `get_my_verification_status`, `get_verification_queue` |
| `app/actions/admin.ts` | `reviewScribeVerification(...)` | `ADMIN` | `review_scribe` |
| `app/actions/plans.ts` | `listMyExamPlans()`, `getExamPlanById(...)`, `createExamPlan(...)`, `updateExamPlan(...)`, `archiveExamPlan(...)`, `upsertExamSession(...)`, `removeExamSession(...)` | `STUDENT` | `get_my_exam_plans`, `get_exam_plan`, `create_exam_plan`, `update_exam_plan`, `archive_exam_plan`, `upsert_exam_session`, `remove_exam_session` |
| `app/actions/nominations.ts` | `findEligibleScribes(...)`, `inviteScribe(...)`, `performNominationAction(...)` | `STUDENT` / Pair | `find_scribes`, `invite_scribe`, `nomination_action` |
| `app/actions/inbox.ts` | `listMyInvitations(...)`, `listPlanNominations(...)`, `getInvitationDetails(...)`, `expirePlanInvitations(...)`, `replaceNominatedScribe(...)` | `SCRIBE` / `STUDENT` / Pair | `get_my_invitations`, `get_plan_nominations`, `get_invitation_details`, `expire_invitations`, `replace_scribe` |
| `app/actions/reporting.ts` | `reportAuthorityDecision(...)`, `getPlanProgress(...)`, `reportScribeHelp(...)`, `getMyImpact()` | `STUDENT` / `SCRIBE` | `report_decision`, `plan_progress`, `report_help`, `my_impact` |
| `app/actions/timeline.ts` | `getTimeline(...)`, `setChecklistItem(...)`, `setPhaseComplete(...)` | `STUDENT` | `get_timeline`, `set_checklist_item`, `set_phase_complete` |
| `app/actions/messages.ts` | `listMyConversations()`, `listMessages(...)`, `sendMessage(...)`, `setThreadBlock(...)` | Participant | `get_my_conversations`, `get_messages`, `send_message`, `set_thread_block` |
| `app/actions/submissions.ts` | `reportSubmission(...)`, `reportMilestone(...)`, `reportAccommodation(...)`, `getDecisionHistory(...)` | `STUDENT` | `report_submission`, `report_milestone`, `report_accommodation`, `get_decision_history` |
| `app/actions/moderation.ts` | `reportMessage(...)`, `listMyReports()`, `listModerationReports(...)`, `reviewModerationReport(...)`, `listAuditLog(...)` | Participant / Active / `ADMIN` | `report_message`, `get_my_reports`, `get_reports`, `review_report`, `get_audit_log` |
| `app/actions/assistant-tools.ts` | `getPolicyFaqs(locale)`, `searchPolicy(...)`, `getOfficialPolicyLink()`, `checkAcademicLimit(...)`, `getMyPlanSummary(...)`, `getMyNextSteps(...)`, `getMatchAvailabilitySummary(...)` | Active / `STUDENT` | `get_policy_faqs` (017) + six 016 tools |
| `app/api/heatmap/route.ts` | `GET /api/heatmap` | Public / Anon | `district_bands` |
| `app/api/assistant/route.ts` | `POST /api/assistant` | Signed-in | Vercel AI SDK (`ai` + `@ai-sdk/google`, configurable `AI_MODEL`) with automatic deterministic FAQ/checklist fallback |

## Assistant Response Contract (`POST /api/assistant`)
- `mode`: `"AI_WITH_TOOLS"` or `"DETERMINISTIC_FALLBACK"`
- `status`: `"ANSWER"` or `"SAFE_ABSTENTION"`
- `reply`: grounded answer or localized fallback message
- `toolsUsed`: names of scoped RPC tools executed
- `citations`: validated `{ title, issueDate, section, url }` entries returned strictly from tool rows
- `faqSuggestions`: up to 3 fixed bilingual FAQ items from `get_policy_faqs` / saved bundle (**never sent to the model**)
- `faqMode`: `"live"` or `"saved"`
- `fallbackKey`: optional key (`privacy`, `form`, `action`, `approval`, `plan`, `urgent`, `limited`, `offline`, `clarify`, `unknown`, `demo`)
- `notice`: demo / offline / rate-limit notice string
- `nextSteps`, `urgent`, `demoOnly`: included when relevant

## Security Notes
- `revealConfirmedContact()` uses `unstable_noStore()` and blocks reserved synthetic demo numbers (`/^\+8801[3-9]00000\d{3}$/`) from producing `wa.me` links.
- `get_policy_faqs` is strictly kept out of AI model tool definitions; the UI renders fixed FAQ text separately from generated answers.
- `POST /api/assistant` enforces auth (`401`/`403`), sliding-window rate limiting (`429`), 4 KB body cap (`422`), `stepCountIs(4)`, `maxOutputTokens: 500`, 15 s timeout, and `Cache-Control: no-store, private`.
- Error mapping (`lib/supabase/errors.ts`) maps `42501`, `PT429`, `23P01`, `PT409`, `55P03`, `40P01`, `23505`, `22023`, `23514`, `22P02`, `P0002`, and `PGRST116` without exposing SQL internals.
