# User Journeys and Scenarios

## 1. Student journey — happy path

1. Register/sign in as student.
2. Open My Exam Plan and create a plan.
3. Enter candidate level and examination information.
4. Open Find Scribes.
5. Review eligible profiles and why each matched.
6. Invite one scribe as primary and another as backup.
7. Primary and backup independently accept.
8. Student confirms each accepted invitation.
9. WhatsApp contact becomes visible to the student and each confirmed scribe only.
10. Student arranges a face-to-face meeting.
11. In the timeline, open the meeting phase and use the checklist to collect details required for the official form.
12. Download the official Schedule 2 form from the official source and complete it independently.
13. Check the form and supporting documents.
14. Submit to the relevant authority using that authority's instructions.
15. Manually mark application submitted and record date/notes.
16. Record authority decision separately for primary and backup.
17. Complete remaining preparation milestones.
18. If at least one scribe is reported approved and required tasks are done, show qualified readiness.

## 2. Student journey — one scribe only

- Student invites and confirms one scribe.
- Plan remains valid.
- Timeline indicates that backup is not nominated and recommends finding one.
- Do not block application preparation or mark the plan invalid solely because there is no backup.
- Readiness requires at least one approved scribe, not two.

## 3. Student journey — primary accepts, backup declines

- Keep the accepted primary.
- Keep the declined invitation in history.
- Allow the student to invite a replacement backup.
- Do not force the student to restart the exam plan.
- Student may continue with primary while backup search remains optional/in progress.

## 4. Student journey — backup accepts, primary declines

- Keep the accepted backup.
- Allow replacement primary or let the student proceed with the accepted backup. Avoid automatic role swaps; a future explicit reassignment needs policy review and preserves nomination-specific authority history.
- Do not delete the declined record.
- Keep one-primary/one-backup current-slot constraints.

## 5. Both scribes decline

- Keep the exam plan.
- Mark both invitations declined.
- Allow new invitations.
- Do not expose the student's request publicly.

## 6. Authority decision combinations

| Primary | Backup | Expected result |
|---|---|---|
| Approved | Approved | Either approved scribe can serve, subject to authority instructions |
| Approved | Pending | Primary is reported approved; backup decision remains pending |
| Pending | Approved | Backup is reported approved; primary remains pending |
| Rejected | Approved | Backup can serve if authority approved that person |
| Approved | Rejected | Primary can serve if authority approved that person |
| Rejected | Rejected | Student needs replacement and revised submission as instructed by authority |
| Pending | Pending | Do not show ready |
| Unknown | Approved | Backup can be the approved option; clarify primary's status |

Authority decision must be tracked per scribe. Never infer one person's decision from the other.

## 7. Scribe journey

1. Register/sign in as scribe.
2. Complete profile: education, institution, location, skills and availability.
3. Submit platform verification evidence or request in-person review.
4. Wait for platform verification.
5. Once verified, become eligible to appear in matching results.
6. Receive a private invitation for a particular exam plan and slot.
7. Review plan information that is safe to disclose.
8. Accept or decline.
9. If accepted and student confirms, access permitted student contact/WhatsApp details.
10. Coordinate directly with student and attend the agreed meeting.

## 8. Timeline journey

Each phase should include:
- Phase name and concise purpose.
- Current state: not started, in progress, completed, needs review, or blocked (guidance only).
- What to do.
- Information to collect.
- Documents to prepare.
- Optional checklist.
- Manual completion action.
- A note explaining what happens next.

Example phases:
1. Find and confirm scribes.
2. Face-to-face meeting and information collection.
3. Download and fill official application.
4. Application ready for submission.
5. Application submitted.
6. Authority decision.
7. Final arrangements.
8. Exam ready.

The timeline is a guided checklist, not an official workflow. Users can revisit earlier phases. Do not make the UI a rigid wizard that traps users.

## 9. Date change

When exam date changes:
- Recheck all current scribe availability.
- Flag previously confirmed scribes for reconfirmation.
- Do not silently keep stale availability.
- Preserve old date and relevant audit history.
- Recalculate seven-day milestone.
- Explain that student must inform scribes and authority where required.

## 10. Scribe replacement

When student replaces a scribe:
- Do not overwrite or delete the previous nomination.
- Mark old association REMOVED or REPLACED with timestamp and reason; withdraw an outstanding invitation or cancel a confirmed association as applicable.
- Create a new association/invitation.
- Preserve application/timeline history.
- Warn that the student may need to update the authority and resubmit/revise documents.
- Do not automatically claim the authority has accepted the replacement.

## 11. Scribe becomes unavailable or cancels

- Mark availability/cancellation.
- If the other scribe is separately approved and available, show that person as the remaining reported-approved option.
- If neither is available, show urgent warning and advise the student to contact the authority.
- Do not assume a replacement is automatically accepted by the authority.

## 12. Meeting not completed

- Student can mark meeting as pending or missed.
- Show the details still needed for the official form.
- Allow a new meeting date or alternative coordination.
- Do not automatically advance to application-ready.

## 13. Application form and document handling

- ShrutiLekhok links to the original official form.
- Student downloads and fills it outside ShrutiLekhok.
- ShrutiLekhok does not collect a completed application PDF in the MVP.
- ShrutiLekhok checklist may remind the student about fields and attachments.
- Avoid retaining NID, medical documents or other sensitive records unless a later approved requirement justifies it.
- If future document uploads are added, they must be private, purpose-limited and governed by retention/deletion controls.

## 14. Application submission

- Student manually records that submission occurred.
- Optional fields: submission date, authority/office, method, reference number (if the student has one), note.
- These are student-reported facts.
- ShrutiLekhok does not send the application or verify receipt automatically.

## 15. Authority decision

- Student updates each scribe's status separately.
- Show `Student-reported` label and report timestamp.
- Optional evidence may be reviewed by an admin only if the product later supports it.
- Admin platform verification does not change authority status.

## 16. Seven-day milestone

- Show a countdown/milestone relative to exam date.
- Explain that relevant formalities and centre notification should be completed at least seven days before the exam under the policy.
- If fewer than seven days remain and tasks are incomplete, show urgent contact-authority guidance.
- Do not claim ShrutiLekhok has notified the centre.
- Do not block the app or imply that the student has lost the right to sit the exam.

## 17. Messaging privacy

- Before student confirms an accepted invitation: in-app messaging only.
- After confirmation: reveal contact only to student and that specific scribe.
- Primary and backup do not see each other's phone numbers by default.
- Messages are private to conversation participants.
- Admin access to message content is not part of ordinary verification workflow; define exceptional moderation access explicitly if ever implemented.

## 18. Security and abuse scenarios

- A student must not read another student's plan.
- A scribe must not read invitations sent to another scribe.
- A user must not alter their role by changing a request payload.
- Unverified scribes cannot be confirmed.
- A scribe cannot accept an invitation intended for another account.
- A user cannot create duplicate current primary/backup slots.
- Concurrent requests cannot create overlapping confirmed assignments.
- Phone number must not appear in public profile/search payload.
- A user cannot forge authority approval by changing client state.
- Admin verification actions must be audited.

## 19. Demo journey for judges

Use synthetic data and seeded accounts:
- Student demo account.
- Two verified scribe demo accounts.
- Admin demo account.

Demonstrate:
1. Student creates plan.
2. Student sees matching scribes and match reasons.
3. Student sends private primary and backup invitations.
4. Both accept.
5. Student confirms both.
6. WhatsApp contact is revealed only to the relevant parties.
7. Student opens meeting checklist.
8. Student downloads official form.
9. Student manually advances timeline.
10. Student reports primary rejected and backup approved.
11. Timeline reflects backup as the reported-approved option.
12. Student completes final checklist and sees qualified readiness wording.

Clearly label simulated/demo authority decisions as demo data.


## 20. Ask the assistant

Student asks in Bangla, “আমার এইচএসসি পরীক্ষার জন্য কোন শ্রেণির শ্রুতিলেখক নিতে পারব?” The assistant calls the deterministic policy check and reviewed source retrieval, then answers in Bangla with the source and caveat. When asked “What is left before my exam?”, the student selects own plan and the assistant reads its sanitized next steps, identifies the incomplete meeting checklist or pending reported decision, and links the corresponding plan section. Cannot modify anything. If the model or policy evidence is unavailable, show vetted FAQ and manual guidance instead.

## 21. Missing scribes and heatmap

A student searches and finds no available policy-qualified candidates. The app explains hard constraints, offers adjustment of legitimate travel/language preferences, and links to the district map; it never publishes the request. A prospective scribe opens the heatmap, sees a district's coarse demand/supply bands and chooses to register or change declared availability. No individual plan, centre or student contact is shown. If sparse, show “Insufficient aggregate data”. Demo rows are visibly synthetic.

## 22. Live timeline changes

Student confirms primary, checks meeting and application preparation items, and reports submission. Progress updates immediately from stored checklist, but authority label remains pending until manually reported. Exam date changes: seven-day countdown recalculates, availability recheck and relevant phase review flags appear, and readiness drops. Student reconfirms current arrangements; confirmed sessions reserve intervals again. Replacement: new invitation and independent report, old history preserved. One approved available confirmed backup can satisfy readiness even when primary rejected, if all applicable final tasks are done.

## 23. Extended judge flow

After section 19, ask the assistant why the first scribe is unsuitable and what remains; open heatmap with coarse synthetic bands and a suppressed district; demonstrate another test account cannot read the plan or contact. Show the original PDF link, not a generated form.
