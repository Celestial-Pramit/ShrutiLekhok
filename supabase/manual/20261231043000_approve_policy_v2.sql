-- DRAFT — UNAPPLIED (DO NOT APPLY UNTIL HUMAN SIGN-OFF IS COMPLETE)
-- Location: supabase/manual/ (intentionally outside supabase/migrations/ so
-- `supabase db push` cannot accidentally publish unreviewed passages).
--
-- Before running or moving this file into supabase/migrations/:
--   1. Open the official Bengali PDF scan (2025-12-10):
--      https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf
--   2. Tick every approved entry in docs/FAQ_REVIEW.md (English & বাংলা separately).
--   3. Record any corrections in a separate migration BEFORE approving.
--   4. Do NOT reset Supabase.
--
-- To verify current row counts before approval (read-only):
--   select locale, count(*) as total, count(human_reviewed_at) as approved
--   from private.policy_sections s
--   join private.policy_versions v on v.id = s.policy_version_id
--   where v.active and v.applicability = 'BD'
--   group by locale
--   order by locale;

begin;

-- 1. Stamp the active BD 2025-12-10 policy version as human-reviewed.
update private.policy_versions
set human_reviewed_at = now()
where applicability = 'BD'
  and active = true
  and issue_date = '2025-12-10';

-- 2. Stamp all verified EN and BN sections for that active version.
--    (If approving only a subset, add: and s.section_ref in (...))
update private.policy_sections s
set human_reviewed_at = now()
from private.policy_versions v
where v.id = s.policy_version_id
  and v.applicability = 'BD'
  and v.active = true
  and v.issue_date = '2025-12-10'
  and s.locale in ('en', 'bn');

commit;

-- Post-publish verification (expected: bn = 20, en = 20):
--   select locale, count(*) as approved_count
--   from private.policy_sections s
--   join private.policy_versions v on v.id = s.policy_version_id
--   where v.active and v.human_reviewed_at is not null
--     and s.human_reviewed_at is not null
--   group by locale
--   order by locale;
