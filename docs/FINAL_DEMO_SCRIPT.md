# ShrutiLekhok — Final 3-Minute Demo Video Script

**Maximum duration:** **3:00** (including opening title and closing credits)  
**Audio / Captions:** English or Bangla narration + clear subtitles  
**Safety rule:** Use synthetic demo accounts only. Mask/never display passwords, API keys, real phone numbers, NIDs, or medical records. Do **not** simulate live AI output or claim government integration.

---

## Storyboard & Narration

### `00:00–00:15` — The Accessibility Problem
- **Visual:** Clean opening card + brief scroll on `/` hero section.
- **EN Narration:** "Every year in Bangladesh, students with visual impairments, physical disabilities, or sudden injuries struggle to find a policy-eligible exam scribe in time—relying on informal searches that risk missed deadlines, double-bookings, and premature exposure of personal contacts."
- **BN Caption:** "প্রতি বছর বাংলাদেশে অনেক পরীক্ষার্থী দৃষ্টিপ্রতিবন্ধিতা বা শারীরিক অসুবিধার কারণে সময়মতো যোগ্য শ্রুতিলেখক খুঁজে পেতে ভোগান্তিতে পড়েন।"

### `00:15–00:30` — Introducing ShrutiLekhok
- **Visual:** Show `/` slogan, architectural frame, SDG 10 · Target 10.2 badge, and role cards.
- **EN Narration:** "Meet ShrutiLekhok — *Every Voice Deserves to Be Written.* Built for SEU CS SPARK 2026 Domain B under SDG 10.2, it is a privacy-first scribe coordination workspace—strictly supporting students and volunteers without replacing examination authorities."
- **BN Caption:** "শ্রুতিলেখক — প্রতিটি কণ্ঠস্বরই লিখিত হওয়ার যোগ্য। SDG 10.2-এর আলোকে একটি নিরাপদ ও নীতিমালা-সম্মত সমন্বয় প্ল্যাটফর্ম।"

### `00:30–00:55` — Student Exam Plan & Schedule Confirmation
- **Visual:** Signed in as `Student` → `/student` → open plan workspace showing sessions, exam level (`HSC` / `SSC`), extra-time note, and schedule confirmation.
- **EN Narration:** "A student creates an exam plan, selects their exam level and district, adds sessions, and confirms the schedule. ShrutiLekhok checks date conflicts and applies Bangladesh's official qualification limits directly on the server."

### `00:55–01:15` — Eligible Scribe Discovery & Private Invitation
- **Visual:** `Student2` → `/student/plans/[id]/matches` (`Synthetic HSC discovery`) filtering `PRIMARY`.
- **EN Narration:** "No public student requests are ever posted. Discovery matches only platform-verified scribes within the Schedule 1 ceiling—such as up to Class 10 for HSC—and sends private, role-scoped invitations for Primary and optional Backup slots."

### `01:15–01:35` — Scribe Acceptance & Student Confirmation
- **Visual:** Separate browser window signed in as `Scribe` → `/scribe` → accept invitation; switch back to `Student` → confirm arrangement.
- **EN Narration:** "Scribes independently accept or decline. PostgreSQL `btree_gist` exclusion constraints prevent overlapping double-bookings transactionally before the student confirms."

### `01:35–01:55` — Privacy-Preserving Contact & Messaging
- **Visual:** `/messages/[conversationId]` showing masked/hidden contact before confirmation, then pair-scoped messaging and consent-based WhatsApp reveal control.
- **EN Narration:** "Before mutual confirmation, contact details stay hidden. Once confirmed, both sides can message privately, block or report issues, and reveal WhatsApp contact only with active consent."

### `01:55–02:15` — Application Tracking & Preparation Timeline
- **Visual:** `/student/plans/[id]` showing Schedule 2 external link, 7-day milestone warning, checklist completion, and independent **Student-reported** authority decisions.
- **EN Narration:** "ShrutiLekhok never fills or submits government forms—it links the original Schedule 2 PDF. Students track their own preparation checklist and record student-reported authority decisions independently for primary and backup scribes."

### `02:15–02:35` — Grounded Bilingual Assistant & Policy Center
- **Visual:** `/assistant` + `/policy`. Ask SSC qualification limit in English or Bangla, show review-pending badge and PDF page 6 link; show safe refusal for an unrelated math/homework query.
- **EN Narration:** "The bilingual assistant explains rules with verified citations—and safely refuses unrelated tasks or unreviewed guesses. Human review status is always displayed openly."

### `02:35–02:50` — 64-District Heatmap & Scribe Impact Card
- **Visual:** `/heatmap` (64 illustrative districts + accessible table toggle), then `/scribe` impact card PNG preview.
- **EN Narration:** "The public heatmap surfaces privacy-suppressed regional availability bands across all 64 districts, while scribes earn voluntary, zero-PII impact cards."

### `02:50–03:00` — Closing Message & Credits
- **Visual:** Clean closing card: **ShrutiLekhok** · *Every Voice Deserves to Be Written.* · SEU CS SPARK 2026 · Domain B · SDG 10.2 · Team & open-source credits.
- **EN Narration:** "ShrutiLekhok. Every Voice Deserves to Be Written."
