# ShrutiLekhok database security review

31 December 2026 · feat/db-foundation · migrations 001–018 · synthetic demonstration

## Findings in priority order

| Severity | Evidence and decision | Owner and release condition |
|---|---|---|
| High for real use | Published demo credentials include an application admin able to moderate accounts. Shared sessions cannot establish a unique human actor. | Owner must isolate the demo from real users and evidence. Never publish project owner credentials or service keys. Review safeguarding, retention and access before any real pilot. |
| High for guidance accuracy, corrected | Version 1 directed readers to the wrong form page, described an unsupported submission route and promised separate seating. | 018 corrects the database. Ship v2 saved content too. Human review remains open. |
| Medium | Database counters participate in the caller transaction. Errors can roll back hits. Fixed minute windows allow boundary bursts. Shared demo accounts consume shared quotas. | Sifat should enforce request limits before expensive work, including failed requests, and verify Auth provider settings. Test limits across instances before public use. |
| Medium | Free text can disclose personal details. Blocking or withdrawing consent stops future structured access but cannot retract previously viewed data. | Keep the demo synthetic. Warn before sending, retain reporting and blocking, exclude bodies and contacts from logs and AI. |
| Medium | Historical approval and help are student reports. Distinct counts prevent repeated credit per beneficiary but cannot establish actual service or prevent collusion. | Label achievements and readiness as self-reported. Keep them separate from official certification. |
| Low | Snapshot windows and invitations age. A synthetic published map is illustrative. | Show source mode and dates, check freshness before recording. |

No critical finding was confirmed in the exercised paths. This review does not certify the hosted project or the application.

## Scope and trust boundaries

Compared the linked public and private catalogs with a disposable PostgreSQL replay. The 30 tables, three view definitions, table constraints, application table triggers, policies and sampled effective privileges matched. Compared 82 routine bodies, definer flags, configuration and client execute rights. Checked migration source for indexes and grants. The local Auth table and uid function were stand-ins. Provider internals, other schemas, infrastructure, storage, real-world abuse resistance and every possible interleaving remain outside this comparison.

- All 30 tables had RLS. Only profiles had direct authenticated table access. own_profile limits SELECT to the caller. edit_name checks the active owner before and after changes. Only display_name is writable. Signup maps SCRIBE explicitly and defaults other metadata to STUDENT. Provisioning an admin requires a trusted owner.
- All 57 public RPCs run with definer privileges and an empty search path. All 25 private routines also pin their path. Neither client role had execute on private helpers. RLS alone cannot protect definer calls. Review the actor and object predicate on every new RPC.
- Anonymous callers can execute district_bands only. get_districts returns a static authenticated directory. The remaining 55 public routines reference the actor helper. Restricted accounts may retain self-profile reads. District bands, directory, plan_progress and my_impact have no explicit database throttle. Consent withdrawal skips the opt-in throttle by design.
- The three private views derive participants, invitation summaries and effective session ranges. None grants client table access. The owner and privileged service processes remain trusted.

## Migration review map

| Migrations | Controls and residual checks |
|---|---|
| 001–003 | Profile provisioning and role/status audit, owner-only contacts, request counters, role and state checks, foreign keys, unique current person and slot, partial GiST exclusion, message retry keys and active help uniqueness. Keep private tables inaccessible by default. |
| 004–006 | Match education, verification, district and full availability including extra time. Lock the plan and scribe at confirmation. Cancellation releases slots. Decisions refer to one association. Only published snapshots reach clients. For computed snapshots suppress both measures when either nonzero contributor count is below five. |
| 007–009 | District and ceiling references, label validation, stale nominations, verification timestamps and owner availability. Reviewers need ADMIN. Education or institution edits invalidate verification. Primary school has no numeric maximum. |
| 010–012 | Session history and schedule invalidation, soft removal, ownership checks, expiry retirement and atomic replacement. Timeline creation and nomination review triggers flag dependent work. A changed schedule preserves the reported authority decision. |
| 013–015 | Participant checks for reads, current relationship for sends, block checks for new writes and contact reveal. Existing history remains visible to participants. Student reports stay separate from moderation. Report status trigger logs actions. Only ADMIN reads the audit RPC. Audit data is protected from clients, not immutable to the owner. |
| 016–018 | Plan tools scope to student, search returns only doubly reviewed excerpts. FAQ browsing has a separate demo path. Version 2 changes citations and copy without adding privileges. |

Reproduce with [test results](TEST_RESULTS.md). Repeat the catalog check after migrations or changes to default privileges.

## Release-candidate live re-verification (31 December 2026 · `feat/product-integration`)

- Re-ran read-only `supabase/demo/catalog.sql` on linked project `oxhibajzfxhhxgupwzpn`: **30** RLS tables (`missing_rls = {}`), **57** authenticated RPCs, **1** anonymous RPC (`district_bands`), `editable = {display_name}`, `exposed_helpers = {}`, `unexpected_paths = {}`, `unexpected_relations = {}`, **64** districts, **40** FAQ rows (**0** human-reviewed), **5** fixture accounts.
- Re-ran `supabase migration list --remote`: **18/18** migrations (`20261230190000`–`20261230191700`) match local and remote.
- Re-ran `supabase/manual/01_preflight_policy_v2.sql` read-only: confirmed **2** standalone non-FAQ `Schedule 1, p. 6` rows (`faq_id IS NULL`) remain separate from the **40** `bd-2025-12-10-v2` FAQ rows.
- Git history secret scan: **0** tracked `.env`/credential files, **0** `sb_secret_`, **0** `AIzaSy`, and **0** real `thk_` keys committed (only prefix check and unit-test placeholder string).
- Hardened `vercel.json` with `Strict-Transport-Security` and `Cache-Control: no-store, private` covering `/auth` and `/api/assistant` in addition to authenticated app routes.
- Added `Cache-Control: no-store, private` and safe `commitSha` reporting (no secrets) to `/api/health`.
- Fixed post-model grounding parity so the optional Gemini branch now calls `validateGeneratedAnswer()` just like the DeepSeek branch, and tightened section sub-clause (`§7(sub)`) and `issue_date` digit-leakage checks.
