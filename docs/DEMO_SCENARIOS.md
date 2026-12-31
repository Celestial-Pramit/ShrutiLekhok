# ShrutiLekhok Judge Walkthrough & Clean Demo Scenarios

**Every Voice Deserves to Be Written.**

Use adult-controlled synthetic accounts only in isolated browser profiles. Never display a real phone number, NID, medical record, API key, or private password in recordings.

## Current Live Fixture Inventory (Read-Only Verified, 31 Dec 2026)

| Exam Plan | Level | District | Schedule Complete | Active Scribes | Status / Purpose |
|---|---|---|---|---|---|
| `Synthetic HSC discovery` | `HSC` | `DHAKA` | Yes | `0` | **Primary discovery demo** (ready for fresh invitations) |
| `Synthetic SSC coordination` | `SSC` | `DHAKA` | Yes | `2` | **Primary coordination demo** (paired primary/backup + timeline) |
| `Synthetic past exam` (×2) | `SSC` | `DHAKA` | Yes | `1` each | Archived past exams supporting scribe impact count |
| `QA Demo HSC 0130` | `HSC` | `DHAKA` | Yes | `2` | Prior QA verification plan (archive via UI before recording if desired) |
| `QA UI HSC 0202` | `HSC` | `DHAKA` | Yes | `2` | Prior QA verification plan (archive via UI before recording if desired) |
| `QA UI short session` | `HSC` | `DHAKA` | Yes | `1` | Prior QA verification plan (archive via UI before recording if desired) |
| `QA replacement Feb 4` | `HSC` | `DHAKA` | Yes | `1` | Prior QA verification plan (archive via UI before recording if desired) |

> **Do NOT reset the database or bulk-delete records.** Keep verified baseline fixtures and audit history intact; archive disposable QA plans only through supported application UI actions.

## Clean 3-Minute Demonstration Path

| Time | Role / Route | Action & Evidence Shown |
|---|---|---|
| `0:00–0:15` | Public `/` | Frame the accessibility challenge for candidates who cannot independently write exams. |
| `0:15–0:30` | `/` | Introduce ShrutiLekhok, *Every Voice Deserves to Be Written*, Domain B, and SDG 10.2. |
| `0:30–0:55` | `Student` → `/student` | Show exam plan creation / schedule confirmation and valid `extra_time` / date checks. |
| `0:55–1:15` | `Student2` → `/student/plans/[id]/matches` | Open `Synthetic HSC discovery`, filter `PRIMARY`, show eligible Class 8 scribes for HSC ceiling (authority still decides). |
| `1:15–1:35` | `Scribe` → `/scribe` | Show private invitation response, conflict-free availability, and student confirmation. |
| `1:35–1:55` | `/messages/[conversationId]` | Show contact stays hidden before mutual confirmation, then pair-scoped messaging & consent reveal. |
| `1:55–2:15` | `Student` → `/student/plans/[id]` | Show application tracking, 7-day milestone warning, checklist completion, and independent student-reported authority decisions. |
| `2:15–2:35` | `/assistant` + `/policy` | Ask SSC limit in EN/BN, show review-pending notice & official PDF page 6 link; show safe refusal for unrelated homework question. |
| `2:35–2:50` | `/heatmap` + `/scribe` | Show 64 privacy-suppressed illustrative districts (accessible table) and aggregate scribe impact card PNG export (zero PII). |
| `2:50–3:00` | Closing | Closing slogan: *Every Voice Deserves to Be Written.* + credits. |


## Judge-Ready Story Fixture (`supabase/demo/judge_story.sql`)
- **Accounts (synthetic only):** Ayesha Rahman (`sl-student@example.com`), Tanvir Hasan (`sl-student2@example.com`), Nusrat Jahan (`sl-scribe@example.com`), Rafi Ahmed (`sl-backup@example.com`), Demo Administrator (`sl-admin@example.com`).
- **Scenario A:** `HSC Final Examination 2027` — 3 upcoming Dhaka sessions (`+30/+30/+20 min`), Nusrat confirmed primary, Rafi backup pending, EN + BN messages.
- **Scenario B:** `HSC Model Examination` — Tanvir's discovery plan with complete schedule for live matching/inviting.
- **Scenario C:** `Previous SSC Examination` — archived historical plan with confirmed contribution and student-reported approval.
- **Scenario D:** `HSC Backup & Replacement Demo` — disposable plan with an open synthetic moderation report for `/admin/reports`.
- **Safety:** Guarded by `JUDGE_STORY_V1` idempotency check, scoped strictly to `sl-*@example.com`, zero deletions of ordinary user records. **Unapplied to shared Supabase.**
