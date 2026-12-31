# Business Rules

Rules are grouped by source. `POLICY` means derived from the 2025 policy. `PRODUCT` means a ShrutiLekhok design decision. `SECURITY` means an enforcement requirement.

## 1. Authority and policy boundaries

- **POLICY-001:** The examination authority retains responsibility for official scribe approval and examination arrangements.
- **PRODUCT-001:** ShrutiLekhok does not approve scribes on behalf of an authority.
- **PRODUCT-002:** Platform verification and authority approval are separate statuses.
- **PRODUCT-003:** Authority decisions entered by students are labelled `Student-reported`.
- **PRODUCT-004:** No board API or automatic authority integration is assumed.
- **PRODUCT-005:** Student downloads and completes the official form independently. ShrutiLekhok does not generate, pre-fill, recreate or submit it.
- **PRODUCT-006:** The student must check the relevant authority's current submission instructions.

## 2. Scribe eligibility

- **POLICY-002:** The policy schedule defines a maximum educational qualification for the scribe for each candidate level.
- **POLICY-003:** A scribe's education must be at or below the permitted maximum. Do not implement this as a minimum.
- **POLICY-004:** Policy levels and ceilings must be represented in one tested mapping, not duplicated in frontend conditionals.
- **POLICY-005:** Clear pronunciation, legible handwriting, spelling and fast writing are prioritization qualities, not substitutes for the education ceiling.
- **PRODUCT-007:** Only platform-verified scribes appear as eligible invitation candidates in the MVP.
- **PRODUCT-008:** Search results must explain eligibility/match reasons.
- **PRODUCT-009:** Do not display an invented AI percentage.

### Qualification ceiling mapping

| Candidate level | Maximum scribe education |
|---|---|
| Primary-level student | A teacher |
| Class 6 | Class 5 |
| Class 7 | Class 6 |
| Class 8 | Class 7 |
| Class 9 | Class 8 |
| SSC | Class 8 |
| HSC | Class 10 |
| Bachelor's / Honours 1st year | HSC |
| Bachelor's / Honours 2nd year | Bachelor's / Honours 1st year |
| Bachelor's / Honours 3rd year | Bachelor's / Honours 2nd year |
| Bachelor's / Honours 4th year | Bachelor's / Honours 3rd year |
| Master's and above | Bachelor's / Honours |

For implementation, use stable enumerated education levels and an explicit mapping. “A teacher” needs a carefully modelled category and must not be guessed as a class level. Confirm exact edge cases against the official schedule before coding the primary-level rule.

## 3. Two-scribe rules

- **POLICY-006:** Candidate may nominate up to two scribes; two is allowed, not mandatory.
- **PRODUCT-010:** ShrutiLekhok models slots `PRIMARY` and `BACKUP`.
- **PRODUCT-011:** At most one current primary and one current backup per exam plan.
- **PRODUCT-012:** The same scribe cannot occupy both slots in the same plan.
- **PRODUCT-013:** Each scribe has an independent invitation response and authority decision.
- **PRODUCT-014:** One-scribe plans remain valid.
- **PRODUCT-015:** Backup is recommended, not a hard requirement.
- **PRODUCT-016:** Replacing a scribe preserves the old association as history.
- **PRODUCT-017:** A rejected primary does not invalidate an independently approved backup, and vice versa.
- **PRODUCT-018:** If both are rejected, student may invite replacements without creating a new exam plan.

## 4. Invitations and confirmation

- **PRODUCT-019:** Student requests are never public.
- **PRODUCT-020:** Only the invited scribe can view/respond to that invitation.
- **PRODUCT-021:** Scribe response is `ACCEPTED` or `DECLINED` (or still `INVITED`).
- **PRODUCT-022:** Student confirmation is a separate action after acceptance.
- **PRODUCT-023:** A declined invitation cannot be confirmed.
- **PRODUCT-024:** Confirmation requires an active account, platform verification and a current valid invitation.
- **PRODUCT-025:** Revalidate eligibility, availability and conflicts at confirmation time.
- **PRODUCT-026:** Repeated confirm requests must be idempotent.

## 5. Contact privacy

- **PRODUCT-027:** Before student confirmation, communication stays in ShrutiLekhok.
- **PRODUCT-028:** After confirmation, reveal WhatsApp contact to the student and that specific scribe only.
- **PRODUCT-029:** Primary and backup do not automatically receive each other's contact details.
- **SECURITY-001:** Phone numbers must never be included in public profile/search responses.
- **SECURITY-002:** WhatsApp contact access must be authorized server-side, not controlled only by hidden UI.
- **SECURITY-003:** Validate/normalize phone numbers before generating `wa.me` links.
- **SECURITY-004:** Conversation read/write access is restricted to its participants.

## 6. Timeline

- **PRODUCT-030:** Timeline progress is manually controlled by the student.
- **PRODUCT-031:** Checklist completion is not proof of external authority action.
- **PRODUCT-032:** A student may reopen completed phases.
- **PRODUCT-033:** Timeline must show what to do, what information/documents are needed and what comes next.
- **PRODUCT-034:** Phase definitions should be centrally configured and versioned.
- **PRODUCT-035:** Changing exam date or scribe nomination flags affected phases for review.
- **PRODUCT-036:** A student cannot mark an authority approval as verified merely by completing a checklist.
- **PRODUCT-037:** Timeline can guide the student but must not lock them into a strict linear wizard.

## 7. Official application

- **PRODUCT-038:** Link to the original official form in Schedule 2 of the policy PDF.
- **PRODUCT-039:** ShrutiLekhok does not create a replacement form.
- **PRODUCT-040:** ShrutiLekhok does not store the completed application file in MVP.
- **PRODUCT-041:** The link must show issuing authority, policy title/date and last-verified date.
- **PRODUCT-042:** The application may require sensitive personal and supporting details; ShrutiLekhok should not copy all those details into reusable public profiles.
- **PRODUCT-043:** User should check the relevant authority's current route and instructions.

Official reference:
https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf

## 8. Authority decisions

- **PRODUCT-044:** Authority status is tracked independently for each scribe: `UNKNOWN`, `PENDING`, `APPROVED`, `REJECTED`.
- **PRODUCT-045:** Authority status must not be inferred from invitation acceptance or platform verification.
- **PRODUCT-046:** Student-entered decisions are `STUDENT_REPORTED`.
- **PRODUCT-047:** A student cannot set an independently verified status.
- **PRODUCT-048:** A change in authority status must be timestamped and audited.
- **PRODUCT-049:** Rejection of one scribe does not automatically reject the other.

## 9. Seven-day milestone and accommodation

- **POLICY-007:** The policy sets a seven-day pre-exam milestone for relevant formalities and written notification to the examination centre.
- **POLICY-008:** The authority is responsible for notifying the centre; ShrutiLekhok does not do this.
- **POLICY-009:** The policy provides additional time of one-quarter of the examination duration (15 minutes per hour), with a minimum of 10 minutes even where the exam is shorter than one hour.
- **PRODUCT-050:** Show the seven-day milestone as a reminder/warning, not a guaranteed automated process.
- **PRODUCT-051:** If the milestone is missed, show urgent guidance to contact the authority; do not block the user.
- **PRODUCT-052:** Accommodation and extra-time decisions are authority decisions, not ShrutiLekhok decisions.
- **PRODUCT-053:** Record accommodation requests and reported outcomes separately from authority approval of a scribe.

## 10. Matching and availability

- **PRODUCT-054:** Hard filters run before preference ranking.
- **PRODUCT-055:** Hard filters include policy education ceiling, platform verification, active account, date availability and no confirmed scheduling conflict.
- **PRODUCT-056:** Preference ranking may include location, language/subject fit and relevant skills.
- **PRODUCT-057:** Availability and conflict must be rechecked when an invitation is accepted/confirmed.
- **SECURITY-005:** Prevent overlapping confirmed assignments using a database transaction/constraint/locking strategy, not frontend checks alone.

## 11. Data and security

- **SECURITY-006:** Enable Supabase RLS on every user-owned or sensitive table.
- **SECURITY-007:** Never expose service-role key in browser code.
- **SECURITY-008:** Validate all input server-side (Zod).
- **SECURITY-009:** Admin-only operations require server-side role checks and audit events.
- **SECURITY-010:** Sensitive identity/medical evidence is private and minimized.
- **SECURITY-011:** Do not put NID or medical information in public profile/search endpoints.
- **SECURITY-012:** Use rate limits for sign-in, invitations, messaging and verification submissions.
- **SECURITY-013:** Do not trust client-provided user ID, role, approval or verification state.
- **SECURITY-014:** Protect against IDOR by checking plan ownership and invitation participation on every server operation.

## 11A. Additional product and security rules (v2.0)

- **PRODUCT-058:** Live means current persisted app state, not a live connection to an authority. Only the student records external milestones.
- **PRODUCT-059:** Progress denominator is applicable required checklist items; optional backup tasks excluded when backup is not pursued. If zero applicable items, show “Not yet configured,” not 100%.
- **PRODUCT-060:** Reported ready requires the SAME current nomination to be confirmed, reported approved and available for the plan; required final tasks complete and seven-day outcome represented. A missed milestone warns but does not independently block readiness.
- **PRODUCT-061:** A changed schedule sets affected availability to `RECHECK_REQUIRED` and prevents reported-ready until rechecked and renewed commitment validated; replaced nomination starts authority status `UNKNOWN`.
- **PRODUCT-062:** Outstanding invitations can expire by platform-configured date; no invented official deadline. Search results are not bookings.
- **PRODUCT-063:** Plan-wide availability must cover all known sessions; unknown dates or non-comparable qualifications require clarification rather than eligibility guarantee. Primary teacher special case is not numerically ranked.
- **PRODUCT-064:** Authority status source is `STUDENT_REPORTED` only in MVP; `ADMIN_EVIDENCE_REVIEWED` is reserved for future explicitly authorized process.
- **PRODUCT-065:** No official application file or auto-fill, including through the assistant.
- **PRODUCT-066:** Assistant answers are read-only and grounded in reviewed sources, with citations; no eligibility override, unofficial approval or external agent action.
- **PRODUCT-067:** Heatmap is an indicative platform proxy; one distinct plan with unresolved need counts once, one active verified opted-in scribe counts once per district snapshot. Never claim precise shortage or coverage from these non-equivalent units.
- **SECURITY-015:** Heatmap uses fixed versioned snapshots, only reviewed coarse bands, consent and a proposed minimum of 5 distinct accounts per nonzero released metric; suppress entire district row if either metric risks disclosure. No arbitrary filters, live counts or drilldown. No raw rows exposed. Raise threshold if privacy review requires.
- **SECURITY-016:** Chatbot tools must check session and ownership independently. No arbitrary SQL, URL fetching, private message/contact tools or mutations. Treat prompts and retrieved text as untrusted. Redact logs, rate-limit and enforce quotas/timeouts.
- **SECURITY-017:** Prevent pre-confirmation contact sharing as far as practical (hide structured fields, warn and block obvious phone/link patterns, report/block; do not claim free-text filtering is perfect). Contact release only for current confirmed pair with consent; revoke future access at cancellation/replacement.
- **SECURITY-018:** Use adult-controlled synthetic demo accounts. Real minors require reviewed consent, safeguarding and supervised communication process prior to production. No real identity, medical or student records in demo.
- **SECURITY-019:** Contact fields in separate restricted storage; safe projections only. RLS row access alone cannot hide columns.
- **SECURITY-020:** Changing dates or losing verification/availability invalidates readiness without changing the externally reported decision. Audit revisions; no official certification implied.

## 12. Rules requiring policy review before production

The following require a final check against the latest policy and authority notices:
- Exact meaning and data representation of “teacher” for primary-level candidate.
- Whether specific authority requires any extra or different documents for a particular exam.
- Current official submission route and whether a board provides a separate form.
- Any later amendment to the 2025 policy.
- Interpretation of seven-day meeting and notification requirements in each exam context.

Do not silently resolve these in code. Keep policy mapping configurable and document the source/date.


## Heatmap Privacy & Statistical Rules
- **14-day window:** Derived strictly from `private.build_snapshot()` / `public.district_bands()` (`Asia/Dhaka` upcoming 14-day window).
- **Suppression:** Groups with 1–4 distinct contributors are suppressed server-side (`suppressed = true`, bands = `null`). Suppressed cells are always grey across all 3 map modes and never interpreted as zero scribes.
- **Zero demand:** Handled distinctly as `NO_DEMAND` — never represented as 100% coverage.
- **Non-reconstructive charts:** Recharts comparisons display authorized band ranges via non-reconstructive midpoints (`0`, `5-9`, `10-19`, `20+`) and hide charts completely for suppressed districts.
- **RLS preservation:** Zero weakening of RLS or exposure of raw plans/users; `public.district_bands()` remains the only anonymous RPC.
