# Product Requirements Document (PRD)

## 1. Product overview

**ShrutiLekhok — Every Voice Deserves to Be Written.**

Version 2.0 • Bangladesh public and class examinations • SEU CS SPARK 2026, Domain B (SDG 10).

ShrutiLekhok is a coordination and preparation platform for students in Bangladesh who need a scribe for a public or class examination. It helps a student find eligible scribes, invite them privately, confirm a primary and optional backup, prepare to complete the official application independently, and manually track progress until exam arrangements are ready.

ShrutiLekhok reduces the coordination burden. It does not replace the examination authority or make official decisions.

## 2. Problem

A student may struggle to identify an eligible, available scribe, coordinate with that person, collect information needed for the official application, understand the process, and keep track of deadlines and authority decisions. Finding a suitable backup can be especially important if the first scribe becomes unavailable.

The product addresses discovery, coordination, guidance and visibility—not official approval.

## 3. Goals

1. Help students discover scribes who appear eligible under the policy's education-level ceiling.
2. Allow private invitations rather than public broadcasting of student requests.
3. Support a primary and optional backup scribe in one exam plan.
4. Keep communication private until both sides confirm the arrangement.
5. Give students a guided, manually controlled timeline with expandable instructions and checklists.
6. Link to the original official application form; never recreate or pre-fill it.
7. Track each scribe's authority decision separately and label student-reported information accurately.
8. Make the process understandable on mobile and desktop.
9. Answer policy and plan-specific queries with a grounded, read-only agentic assistant.
10. Expose regional scribe availability gaps only through privacy-preserving aggregate bands.
11. Demonstrate a complete, reliable, secure flow for hackathon judges.

## 4. Non-goals

ShrutiLekhok is not:
- A government portal or official examination authority.
- An exam board, institution or examination-centre integration.
- An authority approval or certification service.
- A guarantee that a scribe will be accepted by the authority.
- A public social network or open request marketplace.
- A bidding, payment or commission platform.
- A tool that generates, fills, signs, edits or submits the official application.
- A platform for managing the examination inside the exam hall.
- A medical diagnosis or disability assessment service.
- A facial-recognition, NID API or automated identity database service.
- A full WhatsApp replacement, video-call service or general-purpose chat network.

## 5. Users and roles

### Student
Creates an exam plan, searches eligible scribes, sends private invitations, chooses primary/backup, communicates, downloads the official form, manually tracks preparation and reports authority decisions.

### Scribe
Creates a profile, supplies education and availability information, completes platform verification, receives private invitations, accepts/declines and coordinates with the student.

### Family / guardian
Helps the student understand and complete the process outside the app or alongside the student. No independent guardian access is granted in MVP; a safeguarded delegated-access flow requires a separate decision.

### Admin / verification reviewer
Reviews platform profile evidence, records platform verification outcomes, handles reports and moderation, and views audit records. Admin cannot grant government approval.

### Judge/demo user
Uses seeded demo accounts and synthetic data to complete the demo flow without manual account approval.

## 6. Core experience and navigation

### Student navigation
- **My Exam Plan** — default home and central workspace.
- **Find Scribes**
- **Messages**
- Profile/settings through the account menu.
- Ask Assistant and regional heatmap via plan/resource shortcuts; not additional mandatory navigation tabs.

The following are sections inside My Exam Plan, not separate primary navigation items:
- Scribe selection and confirmation.
- Official application guidance and download link.
- Documents/requirements checklist.
- Authority decision tracking.
- Seven-day milestone and readiness checklist.

### Scribe navigation
- Invitations
- My Availability
- My Profile

### Admin navigation
- Verification Queue
- Reports
- Audit Log

## 7. Primary student journey

1. Student creates one exam plan with exam level, exam type/name, authority/board, exam date or date range, centre/location and optional accommodation needs.
2. Student searches for scribes. Search results show only profiles that meet hard eligibility and verification requirements.
3. Student privately invites a candidate as `PRIMARY` or `BACKUP`.
4. Each invitee independently accepts or declines.
5. Student confirms an accepted scribe. Student may confirm one or both.
6. After confirmation, reveal WhatsApp contact only to the student and that specific confirmed scribe.
7. Student meets scribes and collects details needed for the official form.
8. Student downloads the official application form from the official source and fills it independently.
9. Student manually checks the form and supporting documents, then records that the application was submitted.
10. Student records the authority decision separately for each scribe.
11. Student tracks remaining arrangements, including meeting and centre-notification milestones where applicable.
12. When at least one current confirmed scribe is independently reported approved, available and all required preparation items are complete, show readiness as **Reported ready** or **Ready based on student-reported information**, not as official certification.

## 8. Functional requirements

### FR-01 Account and roles
- Users can register and sign in.
- Each account has a role: `STUDENT`, `SCRIBE` or `ADMIN`.
- Authorization must be enforced server-side and by Supabase RLS.
- Do not trust role values sent by the browser.

### FR-02 Scribe profile
- Scribe can provide display name, general location, education level, institution (where appropriate), languages/subjects, availability and relevant skills.
- Profile does not publicly expose NID, medical information, private phone number or uploaded verification evidence.
- Scribe can update availability.
- Search can use profile fields without revealing private contact details.

### FR-03 Platform verification
- Scribe can submit evidence through a private flow or arrange an in-person review.
- Verification status is `NOT_SUBMITTED`, `PENDING`, `VERIFIED`, `REJECTED` or `NEEDS_MORE_INFO`.
- A verified badge means only **ShrutiLekhok platform profile/qualification verification**.
- It must never be called government-approved or authority-approved.
- Store minimal evidence and define retention/deletion behaviour.

### FR-04 Exam plan
- Student can create and edit an exam plan.
- A plan belongs to one student.
- A student may have multiple plans for different examinations.
- A plan includes candidate exam level, authority/board, exam date or date range, exam location/centre if known, and optional accommodation requests.
- Changing exam date must trigger availability re-check and reconfirmation where necessary.

### FR-05 Private scribe discovery and invitations
- Student search is private.
- No public listing of student requests.
- Student can invite a scribe to a specific plan and slot.
- Invitation is visible only to the intended scribe and the student.
- A plan can have at most one current primary and one current backup nomination.
- A student can proceed with only one scribe.

### FR-06 Confirmation and contact privacy
- Scribe accepts or declines an invitation.
- Student confirms an accepted invitation.
- WhatsApp contact is revealed only after student confirmation and only to the two parties in that specific relationship.
- Primary and backup do not automatically see each other's phone numbers.
- Before confirmation, use in-app messages only.
- Normalize and validate Bangladesh phone numbers before creating `wa.me` links.

### FR-07 Timeline and guidance
- Timeline is manually controlled by the student.
- Each phase has a title, status, instructions, required information/documents and optional checklist items.
- Student can check individual checklist items and mark a phase complete.
- The app must not infer external submission or authority approval from checklist completion.
- Student can reopen a completed phase for review.
- Changes to relevant data can reopen or flag affected phases.
- Timeline phase definitions should be configurable in code/data, not scattered across UI components.

### FR-08 Official application resource
- Show a link to the original official policy PDF containing Schedule 2, the scribe application form.
- Do not generate, pre-fill, recreate or submit the official application.
- Show a clear instruction that the student must download and complete it independently.
- Link should include issuing authority, policy title/date and last-verified date.
- Before public launch, verify that the URL is still valid and check the relevant authority's latest instructions.
- Official PDF reference: https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf

### FR-09 Authority decision tracking
- Student records each scribe's authority status independently: `UNKNOWN`, `PENDING`, `APPROVED`, `REJECTED`.
- Record when it was reported and optional notes.
- Label source as `STUDENT_REPORTED` unless independent evidence is reviewed by an authorized admin.
- Do not let platform verification status alter authority status.
- If one scribe is rejected, the other can remain usable if separately approved.

### FR-10 Final preparation and reminders
- Show the policy's seven-day milestone as a reminder/warning.
- The platform does not notify the exam centre or authority.
- Checklist can include pre-exam meeting, centre notification confirmation, accommodation decision and completion of formalities.
- If the milestone is missed, show urgent guidance to contact the relevant authority; do not block the student.
- Do not claim the authority completed a task unless the student reports it or an authorized evidence review supports it.

### FR-11 Messaging
- Private text messaging between student and invited/confirmed scribe.
- Only participants can read a conversation.
- No group conversation that exposes primary and backup contact information to each other by default.
- Keep scope minimal: no calls, media-heavy chat or message reactions required for MVP.

### FR-12 Admin and audit
- Admin can review platform verification evidence and set platform verification status.
- Admin actions on verification and moderation are audited.
- Admin cannot set authority approval on behalf of the examination authority.
- Reports can be reviewed and acted upon.

### FR-13 Agentic query assistant (agreed MVP differentiator)
- Bangla/English contextual conversation about the reviewed policy, academic limits, official link, and a student's own plan/next steps.
- Agent chooses scoped read-only structured tools; policy answers cite title, section/schedule, official URL and version.
- Never submit, generate or edit government forms; never send messages/invitations, alter milestones, approve scribes or reveal contacts.
- If uncertain or unsupported, abstain and direct to the relevant authority; fallback deterministic FAQs and plan checklist work without AI.
- Explicitly disclose model limitations and provider use; never send identity, medical data, precise addresses, private chat or phone details to provider.

### FR-14 Scribe availability heatmap (agreed MVP differentiator)
- District-level Bangladesh choropleth and equivalent accessible table show coarse demand and supply bands for a fixed upcoming 14-day snapshot.
- Only opted-in activity contributes; suppress small cells and do not show individual requests, map pins, exam centres or identities.
- Supply counts distinct active discoverable verified scribes declaring district availability; demand counts distinct active opted-in plans with at least one unresolved arrangement in the window (not individuals or exact vacancies).
- Use "Insufficient aggregate data" for suppressed cells; do not present the proxy as national statistics or guaranteed eligible supply. Label snapshot date and synthetic demo data.

### FR-15 Live preparation timeline
- The exam plan is the single workspace: completed applicable required items / total applicable required items, expandable phases, next action, seven-day warning and pending/review states.
- A change made by student appears immediately after server persistence; optional realtime refresh for invitation and message events. External events remain manually reported and are never detected or auto-completed.
- Display actual completion timestamps, applicable vs optional tasks, reopened/review-required items and explicit readiness separately. Backup is optional; no checklist percentage alone establishes readiness.
- Dates, nomination changes and reported authority changes trigger relevant review flags; warn when a confirmed scribe's availability becomes stale.

### FR-16 Availability and contingency
- Scribes declare district, intervals and backup willingness. Plan can define dated sessions; prefer complete plan-wide coverage (including planned extra time if applicable).
- A confirmed primary or backup reserves their session intervals. Search/invitation does not reserve. Recheck at acceptance and confirmation; reject overlap transactionally.
- When no matching scribe exists, explain which constraints limit results; allow legitimate search preference changes, never relax policy ceilings. Replacement is a fresh private nomination with independent approval status.
- Cancelled or replaced associations no longer expose contact via the app; prior disclosure cannot be undone. Keep participant-only history subject to safeguarding/moderation.

## 9. Policy-derived matching

The policy schedule sets a **maximum educational qualification** for a scribe based on the candidate's level. A scribe must not exceed that ceiling. Do not reverse this into a minimum qualification.

| Candidate level | Scribe maximum education |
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

Matching hard filters:
- Scribe is platform-verified.
- Scribe's education does not exceed the policy ceiling.
- Account is active and not restricted.
- Availability matches the exam date/range.
- No conflicting confirmed assignment.

Preference ranking (not policy eligibility):
- Geographic proximity / practical travel.
- Language and subject compatibility.
- Availability confidence.
- Clear pronunciation, legible handwriting, spelling and fast writing skills.

Show reasons for a match. Do not show an invented AI match percentage.

## 10. Readiness semantics

Use explicit, careful labels:
- `In progress`
- `Waiting for scribe`
- `Waiting for application submission`
- `Waiting for authority decision`
- `At least one scribe reported approved`
- `Preparation incomplete`
- `Reported ready`

Never use wording that implies ShrutiLekhok itself has officially approved a scribe or guaranteed an exam arrangement.

## 11. Accessibility and usability

- Mobile-first responsive design.
- Plain language, short instructions and clear next action.
- Keyboard accessible controls and visible focus.
- Do not rely on colour alone for status.
- Use readable typography and sufficient contrast.
- Provide Bangla-ready text architecture even if initial demo UI is English.
- Avoid complex navigation and backend terminology.

## 12. MVP acceptance summary

A student can create a plan, privately invite one or two synthetic scribes, receive independent responses, confirm one or both, message them, see WhatsApp contact after confirmation, download the official form, manually progress through the timeline, record independent authority decisions, and reach a clearly qualified readiness state. RLS prevents cross-user access. Tests cover the primary/backup edge cases.

The showcase also demonstrates contextual grounded chatbot queries and aggregate heatmap bands with synthetic-data labels and privacy suppression.


## Interactive Bangladesh Heatmap Update (FR-14)
- Local `public/maps/bangladesh-adm2.geojson` (64 ADM2 districts from geoBoundaries gbOpen BGD, CC BY 3.0 IGO) rendered via client-only **React Leaflet / Leaflet.js** with zero external map tile requests.
- Three interactive map modes: **Shortage Map** (default), **Student Demand**, and **Scribe Availability**.
- Responsive 60% / 40% dashboard with nationwide aggregate KPI cards, bilingual (EN/BN) district search, division metadata, **Recharts** band comparison chart, critical shortage quick-jump pills, and sortable keyboard-accessible 64-district table.
