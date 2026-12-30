-- READ-ONLY PREFLIGHT — Run BEFORE supabase/manual/20261231043000_approve_policy_v2.sql
-- Expected Supabase project ref: oxhibajzfxhhxgupwzpn
-- Never run destructive commands. All column names are explicitly qualified.

-- 1. Confirm active BD policy version metadata (expect exactly 1 row)
select
  v.id,
  v.applicability,
  v.issue_date,
  v.source_url,
  v.active,
  v.human_reviewed_at as version_human_reviewed_at
from private.policy_versions v
where v.applicability = 'BD'
  and v.active = true;

-- 2. Breakdown of FAQ vs non-FAQ rows (expect: bn v2 FAQ=20, en v2 FAQ=20, bn null non-FAQ=1, en null non-FAQ=1)
select
  s.locale,
  coalesce(s.faq_version, '<none>') as faq_version,
  (s.faq_id is not null) as is_faq,
  count(*) as total_rows,
  count(s.human_reviewed_at) as section_approved_rows,
  count(v.human_reviewed_at) as version_approved_rows
from private.policy_sections s
join private.policy_versions v on v.id = s.policy_version_id
where v.applicability = 'BD'
  and v.active = true
group by s.locale, coalesce(s.faq_version, '<none>'), (s.faq_id is not null)
order by is_faq desc, faq_version, s.locale;

-- 3. Check EN/BN FAQ ID parity and duplicate guard (expect 0 rows returned)
with faq_pairs as (
  select
    s.faq_id,
    count(*) filter (where s.locale = 'en') as en_count,
    count(*) filter (where s.locale = 'bn') as bn_count
  from private.policy_sections s
  join private.policy_versions v on v.id = s.policy_version_id
  where v.applicability = 'BD'
    and v.active = true
    and s.faq_version = 'bd-2025-12-10-v2'
    and s.faq_id is not null
  group by s.faq_id
)
select faq_id, en_count, bn_count
from faq_pairs
where en_count <> 1 or bn_count <> 1;

-- 4. List the exact 20 FAQ IDs per locale (inspect against 02_manifest_policy_v2.md)
select
  s.faq_id,
  s.locale,
  s.pdf_page,
  s.section_ref,
  s.human_reviewed_at as section_human_reviewed_at
from private.policy_sections s
join private.policy_versions v on v.id = s.policy_version_id
where v.applicability = 'BD'
  and v.active = true
  and s.faq_version = 'bd-2025-12-10-v2'
  and s.faq_id is not null
order by s.pdf_page, s.faq_id, s.locale;

-- 5. Confirm standalone non-FAQ passages remain excluded from automatic FAQ approval
select
  s.policy_version_id,
  s.locale,
  s.section_ref,
  s.faq_version,
  s.faq_id,
  s.human_reviewed_at as section_human_reviewed_at
from private.policy_sections s
join private.policy_versions v on v.id = s.policy_version_id
where v.applicability = 'BD'
  and v.active = true
  and s.faq_id is null
order by s.locale, s.section_ref;
