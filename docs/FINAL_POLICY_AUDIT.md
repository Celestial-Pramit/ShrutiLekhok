# ShrutiLekhok — Final Official Policy & Knowledge-Base Audit

**Audit date:** 31 December 2026  
**Bundle audited:** `bd-2025-12-10-v2` (20 English + 20 Bangla FAQ entries in `config/assistant-bd.json` and `supabase/migrations/20261230191700_policy_corrections.sql`)  
**Primary controlling source:** Ministry of Education, Secondary and Higher Education Division, *পাবলিক ও শ্রেণি পরীক্ষায় শ্রুতিলেখক এর সেবা গ্রহণ সংক্রান্ত নীতিমালা ২০২৫* (issued 10 December 2025 / ২৫ অগ্রহায়ণ ১৪৩২ বঙ্গাব্দ, Memo `37.00.0000.071.99.009.25-721`), forwarded by Dhaka Education Board (Memo `ঢাবো/পনি/৬৪৫`, dated 22 December 2025).  
**PDF URL:** https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf (8 scanned pages, including covering letter as PDF page 1).  
**Human approval status:** **0 / 40 approved** (AI-assisted visual scan inspection only — **NOT** human sign-off or official legal endorsement).

> **Important Distinction**
> - **Official policy facts:** Directly verified from the scanned Bengali PDF pages 1–8.
> - **Authority decisions:** Examination authorities independently verify eligibility, equivalence, device permissions, extra-time rounding, and scribe approvals.
> - **Platform features:** ShrutiLekhok matching limits, automated exclusion checks, platform verification badges, and seven-day UI warnings are **application features**, not government submission portals.
> - **Illustrative data:** All demo plans, districts, and accounts are synthetic.

---

## 1. PDF Structure Verification (8 Scanned Pages)

| PDF Page | Printed Page | Verified Content |
|---|---|---|
| 1 | Cover letter | Dhaka Education Board forwarding letter (`ঢাবো/পনি/৬৪৫`, 22/12/2025) signed by Prof. S. M. Kamal Uddin Haider. |
| 2 | ১ | Ministry header (`37.00.0000.071.99.009.25-721`, 10/12/2025); `§1` title, `§2(ক)–(ঘ)` definitions, `§3` Rights & Protection of Persons with Disabilities Act 2013 §16(1), `§4` scope (schools, colleges, universities, general/technical/madrasa boards), `§5` scribe qualifications & skills. |
| 3 | ২ | `§6` scribe exam-day duties (read accurately, write verbatim, fill roll/reg/name, explain diagrams, follow centre rules); `§7(1)–(6)` nomination, online/direct filing via Schedule 2, authority verification & rejection, volunteer outreach, 7-day pre-exam meeting when authority nominates, 7-day formality completion. |
| 4 | ৩ | `§7(7)` written notice to exam centre ≥7 days prior; `§8(1)` max 2 nominees (1 writes at a time); `§9(1)–(2)` extra time (1/4 duration, 15 min/hr, proportional <1 hr, min 10 min); `§10(1)–(4)` assistive devices & offline computer permission; `§11(ক)–(খ)` ground-floor exam & reasonable seating. |
| 5 | ৪ | `§11(গ)–(চ)` lighting, accompanying parent/guardian, extra requests via Schedule 2, extra time; `§12(1)–(2)` Disability ID / Suborna Nagorik Card and 6-month Civil Surgeon / UH&FPO medical certificate; `§13` honorarium & certificate; `§14` 7-working-day grievance redressal & fraud prevention. |
| 6 | ৫ | `§15` amendment/clarification clause; **তফসিল-১ (Schedule 1)** complete 12-row qualification ceiling table; start of **তফসিল-২ (Schedule 2)** official application form. |
| 7 | ৬ | Continuation of **তফসিল-২**: nominee 1 & 2 details table, assistive device table, reasonable accommodation checkboxes (1–5). |
| 8 | ৭ | Applicant block + **৯টি সংযুক্তি (9 attachments)** checklist; signed by Rehana Parvin, Secretary, Secondary & Higher Education Division (10/12/2025). |

---

## 2. Schedule 1 Numerical Mapping Verification (PDF Page 6)

| Row | Exam Level (Bengali Scan) | Max Scribe Qualification (Scan) | DB `private.ceilings` Mapping | Status |
|---|---|---|---|---|
| 1 | প্রাথমিক পর্যায়ের শিক্ষার্থী | একজন শিক্ষক | `PRIMARY` → `null` (manual authority guidance) | Exact match |
| 2 | ষষ্ঠ শ্রেণি | পঞ্চম শ্রেণি | `CLASS_6` → `CLASS_5` | Exact match |
| 3 | সপ্তম শ্রেণি | ষষ্ঠ শ্রেণি | `CLASS_7` → `CLASS_6` | Exact match |
| 4 | অষ্টম শ্রেণি | সপ্তম শ্রেণি | `CLASS_8` → `CLASS_7` | Exact match |
| 5 | নবম শ্রেণি | অষ্টম শ্রেণি | `CLASS_9` → `CLASS_8` | Exact match |
| 6 | এস.এস.সি | অষ্টম শ্রেণি | `SSC` → `CLASS_8` | Exact match |
| 7 | এইচ.এস.সি | দশম শ্রেণী | `HSC` → `CLASS_10` | Exact match |
| 8 | স্নাতক/স্নাতক (সম্মান) ১ম বর্ষ | এইচ.এস.সি | `HONOURS_1ST_YEAR` → `HSC` | Exact match |
| 9 | স্নাতক/স্নাতক (সম্মান) ২য় বর্ষ | স্নাতক/স্নাতক (সম্মান) ১ম বর্ষ | `HONOURS_2ND_YEAR` → `HONOURS_1ST_YEAR` | Exact match |
| 10 | স্নাতক/স্নাতক (সম্মান) ৩য় বর্ষ | স্নাতক/স্নাতক (সম্মান) ২য় বর্ষ | `HONOURS_3RD_YEAR` → `HONOURS_2ND_YEAR` | Exact match |
| 11 | স্নাতক (সম্মান) ৪র্থ বর্ষ | স্নাতক/স্নাতক (সম্মান) ৩য় বর্ষ | `HONOURS_4TH_YEAR` → `HONOURS_3RD_YEAR` | Exact match |
| 12 | স্নাতকোত্তর ও এর উপর | স্নাতক/স্নাতক (সম্মান) | `MASTERS_AND_ABOVE` → `BACHELORS_HONOURS` | Exact match |

---

## 3. Schedule 2 Attachments Verification (PDF Page 8)

All **9** attachments listed on PDF page 8:
1. পরীক্ষার্থীর প্রবেশপত্র (Candidate admit card)
2. পরীক্ষার্থীর নিবন্ধন কার্ড (Candidate registration card)
3. আবেদনপত্রের কপি (Applicant's copy)
4. পরীক্ষার্থীর এনআইডি/জন্মনিবন্ধন এর কপি (Candidate NID / birth certificate copy)
5. প্রতিবন্ধিতা সনদপত্র/সুবর্ণ নাগরিক পরিচয়পত্র (Disability certificate / Suborna Nagorik card)
6. সিভিল সার্জন/উপজেলা স্বাস্থ্য ও পরিবার কল্যাণ কর্মকর্তা কর্তৃক প্রত্যয়নের সত্যায়িত কপি (Attested medical certification)
7. শ্রুতিলেখকের এনআইডি/জন্মনিবন্ধন এর কপি (Scribe NID / birth certificate copy)
8. শ্রুতিলেখকের অধ্যয়নরত প্রতিষ্ঠান/বিভাগ কর্তৃক ছবিযুক্ত প্রত্যয়নের মূলকপি (Original photo attestation from scribe's institution/department)
9. পরীক্ষায় ব্যবহারযোগ্য সহায়ক ডিভাইসের বৈধ সনদ/প্রত্যয়ন/নথি (Valid certificate/documentation for assistive devices)

---

## 4. Per-FAQ Bilingual Audit Matrix (40 Entries — `bd-2025-12-10-v2`)

| # | `faq_id` | Locale | Current Answer (Summary) | PDF Page | Section / Schedule | Verified Interpretation | Discrepancies / Minor Nuances | Required Correction | Human Status |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `role` | `en` | Scribe writes dictated answers; candidate decides. | 2 | `§2(a)` | Matches `§2(ক)` verbatim-writing duty. (Also `§6` covers reading questions & filling roll/reg.) | Minor omission of `§6` duties (question reading, roll/reg, diagrams) — acceptable for summary. | None required | Pending (0/1) |
| 2 | `role` | `bn` | পরীক্ষায় মুখে বলা উত্তর লিখবেন; উত্তর পরীক্ষার্থীই ঠিক করবেন। | 2 | `§2(a)` | Matches `§2(ক)`. | Same optional note about `§6`. | None required | Pending (0/1) |
| 3 | `eligibility` | `en` | Covers visual disability, sudden accident, or permanent disability; check `§12`. | 2 | `§2(b), §12` | Matches `§2(খ)` and `§12` on p. 5. | Note `§12` is physically on PDF page **5** (printed p. 4). | Optional page note (`pp. 2, 5`) in future v3 | Pending (0/1) |
| 4 | `eligibility` | `bn` | দৃষ্টিপ্রতিবন্ধিতা, আকস্মিক দুর্ঘটনা বা স্থায়ী প্রতিবন্ধিতা; ধারা ১২ অনুযায়ী প্রমাণ। | 2 | `§2(b), §12` | Matches `§2(খ)` and `§12`. | `§12` is on PDF p. 5. | Optional page note (`pp. 2, 5`) in future v3 | Pending (0/1) |
| 5 | `apply` | `en` | Apply online or in person to exam authority using Schedule 2 upon date announcement. | 3 | `§7(2)` | Matches `§7(2)` exactly. | Body uses `সংযুক্ত-২`, heading uses `তফসিল-২` (equivalent). | None required | Pending (0/1) |
| 6 | `apply` | `bn` | তারিখ ঘোষণার সঙ্গে সঙ্গে তফসিল ২ অনুযায়ী অনলাইনে বা সরাসরি আবেদন। | 3 | `§7(2)` | Matches `§7(2)` exactly. | None. | None required | Pending (0/1) |
| 7 | `form` | `en` | Schedule 2 spans PDF pp. 6–8; complete outside app. | 6 | `Schedule 2, pp. 6–8` | Exact match (pp. 6–8; printed pp. 5–7). | Clearly separates official form from app workflow. | None required | Pending (0/1) |
| 8 | `form` | `bn` | ৬ নম্বর পৃষ্ঠায় তফসিল ২ শুরু, ৮ নম্বরে শেষ; অ্যাপের বাইরে পূরণ করুন। | 6 | `Schedule 2, pp. 6–8` | Exact match. | None. | None required | Pending (0/1) |
| 9 | `documents` | `en` | Nine attachments on p. 8; `§12(2)` medical cert within 6 months; keep out of chat. | 8 | `Schedule 2 attachments, §12` | Matches all 9 items on p. 8 and 6-month limit on p. 5. | Clarify in future v3 that `§12(2)` applies specifically to low-vision/accident/permanent-disability medical certs. | Optional nuance note in v3 | Pending (0/1) |
| 10 | `documents` | `bn` | ৮ নম্বরে নয়টি সংযুক্তি; ধারা ১২(২) চিকিৎসা প্রত্যয়ন ৬ মাসের মধ্যে। | 8 | `Schedule 2 attachments, §12` | Exact match. | Same minor scope clarification (`§12(2)` vs `§12(1)`). | Optional nuance note in v3 | Pending (0/1) |
| 11 | `backup` | `en` | Nominate up to 2 scribes; only 1 approved writes at a time. | 4 | `§8` | Matches `§8(1)` exactly. | None. | None required | Pending (0/1) |
| 12 | `backup` | `bn` | সর্বোচ্চ দুজন; একবারে অনুমোদিত একজন লিখবেন। | 4 | `§8` | Matches `§8(1)` exactly. | None. | None required | Pending (0/1) |
| 13 | `authority` | `en` | Exam authority decides; app badge is platform review only. | 3 | `§7(3)` | Matches `§7(3)` + separates platform feature clearly. | None. | None required | Pending (0/1) |
| 14 | `authority` | `bn` | পরীক্ষা কর্তৃপক্ষ সিদ্ধান্ত জানায়; অ্যাপের চিহ্ন শুধু প্ল্যাটফর্ম যাচাই। | 3 | `§7(3)` | Matches `§7(3)` cleanly. | None. | None required | Pending (0/1) |
| 15 | `unavailable` | `en` | Apply in writing to exam authority / centre secretary / officer-in-charge. | 3 | `§7(1)` | Matches `§7(1)` exactly. | Original PDF has minor internal reference typo ("অনুচ্ছেদ ৩"). | None required | Pending (0/1) |
| 16 | `unavailable` | `bn` | পরীক্ষা গ্রহণকারী কর্তৃপক্ষ / কেন্দ্রসচিব / ভারপ্রাপ্ত কর্মকর্তার কাছে লিখিত আবেদন। | 3 | `§7(1)` | Matches `§7(1)` exactly. | None. | None required | Pending (0/1) |
| 17 | `milestone` | `en` | Formalities & written centre notice ≥7 days prior. | 3 | `§7(6)–(7)` | Content matches both clauses accurately. | **`§7(7)` is physically on PDF page 4**, while link targets `#page=3` (`§7(6)`). | Optional page-range note (`pp. 3–4`) in v3 | Pending (0/1) |
| 18 | `milestone` | `bn` | অন্তত ৭ দিন আগে আনুষ্ঠানিকতা শেষ ও কেন্দ্রকে লিখিত জানানো। | 3 | `§7(6)–(7)` | Content matches accurately. | Same page-span nuance (`pp. 3–4`). | Optional page-range note (`pp. 3–4`) in v3 | Pending (0/1) |
| 19 | `meeting` | `en` | When authority nominates, must offer meeting ≥7 days prior. | 3 | `§7(5)` | Matches `§7(5)` exactly. | None. | None required | Pending (0/1) |
| 20 | `meeting` | `bn` | কর্তৃপক্ষ মনোনীত করলে অন্তত ৭ দিন আগে সাক্ষাতের সুযোগ। | 3 | `§7(5)` | Matches `§7(5)` exactly. | None. | None required | Pending (0/1) |
| 21 | `ssc` | `en` | Max Class 8; above exceeds SSC limit; authority decides. | 6 | `Schedule 1, row 6` | Exact match. | None. | None required | Pending (0/1) |
| 22 | `ssc` | `bn` | সর্বোচ্চ অষ্টম শ্রেণি; চূড়ান্ত সিদ্ধান্ত কর্তৃপক্ষের। | 6 | `Schedule 1, row 6` | Exact match. | None. | None required | Pending (0/1) |
| 23 | `hsc` | `en` | Max Class 10; authority approval required. | 6 | `Schedule 1, row 7` | Exact match. | None. | None required | Pending (0/1) |
| 24 | `hsc` | `bn` | সর্বোচ্চ দশম শ্রেণি; কর্তৃপক্ষের অনুমতি নিতে হবে। | 6 | `Schedule 1, row 7` | Exact match. | None. | None required | Pending (0/1) |
| 25 | `primary` | `en` | Schedule specifies a teacher; auto-matching unavailable in app. | 6 | `Schedule 1, row 1` | Exact match + clearly distinguishes platform behavior. | None. | None required | Pending (0/1) |
| 26 | `primary` | `bn` | একজন শিক্ষক; অ্যাপ স্বয়ংক্রিয় নির্বাচন করে না। | 6 | `Schedule 1, row 1` | Exact match. | None. | None required | Pending (0/1) |
| 27 | `school` | `en` | Classes 6–9 map to Classes 5–8. | 6 | `Schedule 1, rows 2–5` | Exact match. | None. | None required | Pending (0/1) |
| 28 | `school` | `bn` | ষষ্ঠ–নবম শ্রেণির সীমা যথাক্রমে পঞ্চম–অষ্টম শ্রেণি। | 6 | `Schedule 1, rows 2–5` | Exact match. | None. | None required | Pending (0/1) |
| 29 | `honours` | `en` | 1st yr → HSC; 2nd–4th yr → 1st–3rd yr degree. | 6 | `Schedule 1, rows 8–11` | Exact match. | Row 11 says `স্নাতক (সম্মান) ৪র্থ বর্ষ` specifically (pass degree vs honours nuance). | None required | Pending (0/1) |
| 30 | `honours` | `bn` | ১ম বর্ষ এইচএসসি; ২য়–৪র্থ বর্ষ যথাক্রমে ১ম–৩য় বর্ষ। | 6 | `Schedule 1, rows 8–11` | Exact match. | Same minor honours wording note. | None required | Pending (0/1) |
| 31 | `masters` | `en` | Ceiling is bachelor’s or honours degree. | 6 | `Schedule 1, row 12` | Exact match. | None. | None required | Pending (0/1) |
| 32 | `masters` | `bn` | সর্বোচ্চ স্নাতক বা অনার্স। | 6 | `Schedule 1, row 12` | Exact match. | None. | None required | Pending (0/1) |
| 33 | `skills` | `en` | Clear pronunciation, legible handwriting, accurate spelling, writing speed. | 2 | `§5` | Exact match. | None. | None required | Pending (0/1) |
| 34 | `skills` | `bn` | স্পষ্ট উচ্চারণ, পাঠযোগ্য লেখা, শুদ্ধ বানান ও দ্রুত লেখার দক্ষতা। | 2 | `§5` | Exact match. | None. | None required | Pending (0/1) |
| 35 | `extra_time` | `en` | 1/4 duration (15 min/hr), proportional <1 hr, min 10 min. | 4 | `§9(1)` | Exact match. | Rounding rule for fractional minutes (e.g., 50 min → 12.5) left to authority. | None required | Pending (0/1) |
| 36 | `extra_time` | `bn` | এক চতুর্থাংশ (ঘণ্টায় ১৫ মিনিট), আনুপাতিক, ন্যূনতম ১০ মিনিট। | 4 | `§9(1)` | Exact match. | None. | None required | Pending (0/1) |
| 37 | `braille` | `en` | Ask in writing about Braille/screen reader; offline computer needs special permission. | 4 | `§10, Schedule 2` | Offline computer rule matches `§10(4)` accurately. | **Discrepancy note:** PDF `§10(2)–(4)` lists Braille slate/scale, Taylor frame, magnifiers, talking calculator, keyboard/headphones, and offline computer — it does **not** literally mention the phrase *"screen reader"*. | Recommended phrasing update in future v3 after human review | Pending (0/1) |
| 38 | `braille` | `bn` | ব্রেইল বা স্ক্রিন রিডার সম্পর্কে লিখিত আবেদন; কম্পিউটারে ইন্টারনেট নিষিদ্ধ। | 4 | `§10, Schedule 2` | Offline computer rule matches `§10(4)`. | Same wording note: scan does not literally say *"স্ক্রিন রিডার"*. | Recommended phrasing update in future v3 after human review | Pending (0/1) |
| 39 | `room` | `en` | Ground-floor exam and suitable seating; confirm room in advance. | 4 | `§11(a)–(b)` | Exact match (`§11(ক)–(খ)`). | Note `§11(গ)` lighting & `§11(ঘ)` guardian presence continue on PDF p. 5. | None required | Pending (0/1) |
| 40 | `room` | `bn` | নিচতলায় পরীক্ষা ও উপযুক্ত আসনের ব্যবস্থা। | 4 | `§11(a)–(b)` | Exact match. | Same optional note for `§11(গ)–(ঘ)` on p. 5. | None required | Pending (0/1) |

---

## 5. Additional Policy Clauses Verified Outside the 20 FAQs

- **`§14(1)` Grievance Redressal (PDF p. 5):** Affected parties may file complaints with relevant offices/directorates/ministry; complaints are to be resolved within **7 working days** under the policy. *(Good candidate topic for a future v3 FAQ.)*
- **`§13` Honorarium & Certificate (PDF p. 5):** Authorities are expected to provide honorarium/remuneration from exam budgets and issue volunteer appreciation certificates.
- **`§14(3)` Fraud Sanctions (PDF p. 6):** Proven fraud in nomination or exam writing may result in exam cancellation and legal action.
- **No external government APIs / newer amendments check:** This audit verified the **2025-12-10** policy forwarded **2025-12-22** by Dhaka Education Board. Individual boards (Rajshahi, Chattogram, NU, universities, etc.) may issue later operational notices; confirm current circulars before relying on deadlines.

---

## 6. Publication Decision

- **No breaking migration (`019`) is applied right now** because all numeric ceilings, extra-time rules, attachment counts, and core procedural rules in `bd-2025-12-10-v2` match the scanned PDF, and the minor wording refinements (`screen reader` phrasing, page-range notes `pp. 2, 5` and `pp. 3–4`, `§12(2)` scope) can be reviewed cleanly by a human reviewer before publishing a v3 or approving v2.
- **Human review gate stays intact:** `public.search_policy()` continues to return `[]` until an authorized human reviewer signs `supabase/manual/02_manifest_policy_v2.md` and executes the hardened transactional script `supabase/manual/20261231043000_approve_policy_v2.sql`.
