# Human Review Manifest — `bd-2025-12-10-v2`

**Status:** **PENDING HUMAN AUTHORIZATION (0 / 40 approved)**  
**Project Ref:** `oxhibajzfxhhxgupwzpn`  
**Policy Issue Date:** `2025-12-10`  
**Official PDF URL:** `https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf`  
**Knowledge Bundle Version:** `bd-2025-12-10-v2`  
**Audit Reference:** `docs/FINAL_POLICY_AUDIT.md`

> Do **not** fabricate reviewer names, signatures, timestamps, or approval status.  
> Complete every checkbox below after visually checking the Bengali PDF scan and reviewing the nuances flagged in `docs/FINAL_POLICY_AUDIT.md` (especially `braille` / screen reader wording, `milestone` page span pp. 3–4, and `documents` `§12(2)` scope).

## Reviewer Sign-Off Block (Unfilled)

- **Bengali Reviewer Name / Role:** *(pending)*
- **English Reviewer Name / Role:** *(pending)*
- **Review Date (Asia/Dhaka):** *(pending)*
- **Authorized Publisher:** *(pending)*
- **Decision on 2 standalone non-FAQ Schedule 1 passages (`faq_id IS NULL`):** `EXCLUDED` *(default — do not approve unless separately reviewed)*

## Exact Approved FAQ ID Set (20 EN + 20 BN = 40 rows)

| # | `faq_id` | Page | Section | EN Checked | BN Checked |
|---|---|---|---|---|---|
| 1 | `role` | 2 | `§2(a)` | [ ] | [ ] |
| 2 | `eligibility` | 2 | `§2(b), §12` | [ ] | [ ] |
| 3 | `skills` | 2 | `§5` | [ ] | [ ] |
| 4 | `apply` | 3 | `§7(2)` | [ ] | [ ] |
| 5 | `authority` | 3 | `§7(3)` | [ ] | [ ] |
| 6 | `unavailable` | 3 | `§7(1)` | [ ] | [ ] |
| 7 | `milestone` | 3 | `§7(6)–(7)` | [ ] | [ ] |
| 8 | `meeting` | 3 | `§7(5)` | [ ] | [ ] |
| 9 | `backup` | 4 | `§8` | [ ] | [ ] |
| 10 | `extra_time` | 4 | `§9(1)` | [ ] | [ ] |
| 11 | `braille` | 4 | `§10, Schedule 2` | [ ] | [ ] |
| 12 | `room` | 4 | `§11(a)–(b)` | [ ] | [ ] |
| 13 | `form` | 6 | `Schedule 2, pp. 6–8` | [ ] | [ ] |
| 14 | `ssc` | 6 | `Schedule 1, row 6` | [ ] | [ ] |
| 15 | `hsc` | 6 | `Schedule 1, row 7` | [ ] | [ ] |
| 16 | `primary` | 6 | `Schedule 1, row 1` | [ ] | [ ] |
| 17 | `school` | 6 | `Schedule 1, rows 2–5` | [ ] | [ ] |
| 18 | `honours` | 6 | `Schedule 1, rows 8–11` | [ ] | [ ] |
| 19 | `masters` | 6 | `Schedule 1, row 12` | [ ] | [ ] |
| 20 | `documents` | 8 | `Schedule 2 attachments, §12` | [ ] | [ ] |

## Execution Sequence (Only After Sign-Off)

1. Confirm linked Supabase project ref is `oxhibajzfxhhxgupwzpn`.
2. Run read-only preflight: `supabase/manual/01_preflight_policy_v2.sql`.
3. Execute transactional approval: `supabase/manual/20261231043000_approve_policy_v2.sql`.
4. Run read-only post-verification: `supabase/manual/03_post_verify_policy_v2.sql`.
5. Note: `public.search_policy(query_text, locale_code)` returns at most **5** rows per query (`LIMIT 5`). Do not expect a single call to return 20 rows.
6. If any issue is found post-publication, run `supabase/manual/04_rollback_policy_v2.sql`.
