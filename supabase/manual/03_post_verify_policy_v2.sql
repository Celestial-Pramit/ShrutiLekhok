-- READ-ONLY POST-PUBLICATION VERIFICATION
-- Run AFTER authorized execution of supabase/manual/20261231043000_approve_policy_v2.sql
-- Note: public.search_policy(query_text, locale_code) returns AT MOST 5 rows per query (LIMIT 5).

-- 1. Expect version_human_reviewed_at IS NOT NULL
select
  v.applicability,
  v.issue_date,
  v.source_url,
  v.active,
  v.human_reviewed_at as version_human_reviewed_at
from private.policy_versions v
where v.applicability = 'BD'
  and v.active = true;

-- 2. Expect:
--    bn | bd-2025-12-10-v2 | is_faq=true  | total=20 | approved=20
--    en | bd-2025-12-10-v2 | is_faq=true  | total=20 | approved=20
--    bn | <none>           | is_faq=false | total=1  | approved=0
--    en | <none>           | is_faq=false | total=1  | approved=0
select
  s.locale,
  coalesce(s.faq_version, '<none>') as faq_version,
  (s.faq_id is not null) as is_faq,
  count(*) as total_rows,
  count(s.human_reviewed_at) as section_approved_rows
from private.policy_sections s
join private.policy_versions v on v.id = s.policy_version_id
where v.applicability = 'BD'
  and v.active = true
group by s.locale, coalesce(s.faq_version, '<none>'), (s.faq_id is not null)
order by is_faq desc, faq_version, s.locale;

-- 3. Authenticated spot-check (run via authenticated client/app, not anon):
--    public.search_policy('SSC', 'en')     -> expect 1..5 rows including Schedule 1, row 6 (max Class 8)
--    public.search_policy('এসএসসি', 'bn')  -> expect 1..5 rows including Schedule 1, row 6 (অষ্টম শ্রেণি)
--    public.get_policy_faqs('en')          -> expect 20 topics, all reviewed=true
--    public.get_policy_faqs('bn')          -> expect 20 topics, all reviewed=true
