-- MANUAL TRANSACTIONAL APPROVAL — UNAPPLIED (DO NOT RUN WITHOUT HUMAN SIGN-OFF)
-- Location: supabase/manual/ (intentionally outside supabase/migrations/ so
-- `supabase db push` cannot accidentally publish unreviewed passages).
--
-- Target Supabase project ref: oxhibajzfxhhxgupwzpn
-- Bundle version: bd-2025-12-10-v2
-- Policy issue date: 2025-12-10
-- Source URL: https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf
--
-- Prerequisites:
--   1. Authorized human reviewer signed off supabase/manual/02_manifest_policy_v2.md.
--   2. Read-only preflight supabase/manual/01_preflight_policy_v2.sql passed.
--   3. Standalone non-FAQ Schedule 1 rows (s.faq_id IS NULL) remain EXCLUDED.
--   4. Safe for re-execution: preserves existing valid human_reviewed_at timestamps.
--   5. Never reset Supabase.

begin;

do $approve_policy_v2$
declare
  c_expected_issue_date constant date := date '2025-12-10';
  c_expected_source_url constant text := 'https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf';
  c_expected_faq_version constant text := 'bd-2025-12-10-v2';
  c_expected_faq_ids constant text[] := array[
    'role', 'eligibility', 'skills', 'apply', 'authority',
    'unavailable', 'milestone', 'meeting', 'backup', 'extra_time',
    'braille', 'room', 'form', 'ssc', 'hsc',
    'primary', 'school', 'honours', 'masters', 'documents'
  ];

  v_version_id uuid;
  v_active_count integer;
  v_en_total integer;
  v_bn_total integer;
  v_unexpected_ids integer;
  v_parity_errors integer;
  v_non_faq_approved integer;
  v_en_approved integer;
  v_bn_approved integer;
begin
  -- 1. Lock the active BD policy version row and ensure uniqueness.
  select count(*)
    into v_active_count
  from private.policy_versions v
  where v.applicability = 'BD'
    and v.active = true;

  if v_active_count <> 1 then
    raise exception 'Expected exactly 1 active BD policy version, found %', v_active_count;
  end if;

  select v.id
    into strict v_version_id
  from private.policy_versions v
  where v.applicability = 'BD'
    and v.active = true
    and v.issue_date = c_expected_issue_date
    and v.source_url = c_expected_source_url
  for update;

  -- 2. Lock all target FAQ rows before validating and stamping.
  perform 1
  from private.policy_sections s
  where s.policy_version_id = v_version_id
    and s.faq_version = c_expected_faq_version
    and s.faq_id is not null
  for update;

  -- 3. Pre-update integrity checks: exact counts, exact manifest IDs, zero duplicates, EN/BN parity.
  select
    count(*) filter (where s.locale = 'en'),
    count(*) filter (where s.locale = 'bn'),
    count(*) filter (where not (s.faq_id = any(c_expected_faq_ids)))
    into v_en_total, v_bn_total, v_unexpected_ids
  from private.policy_sections s
  where s.policy_version_id = v_version_id
    and s.faq_version = c_expected_faq_version
    and s.faq_id is not null
    and s.locale in ('en', 'bn');

  if v_en_total <> 20 or v_bn_total <> 20 then
    raise exception 'Expected 20 EN and 20 BN FAQ rows for %, found EN=%, BN=%',
      c_expected_faq_version, v_en_total, v_bn_total;
  end if;

  if v_unexpected_ids <> 0 then
    raise exception 'Found % FAQ rows outside the approved manifest ID list', v_unexpected_ids;
  end if;

  select count(*)
    into v_parity_errors
  from (
    select unnest(c_expected_faq_ids) as faq_id
  ) expected
  left join private.policy_sections s
    on s.policy_version_id = v_version_id
   and s.faq_version = c_expected_faq_version
   and s.faq_id = expected.faq_id
  group by expected.faq_id
  having count(*) filter (where s.locale = 'en') <> 1
      or count(*) filter (where s.locale = 'bn') <> 1;

  if v_parity_errors <> 0 then
    raise exception 'EN/BN FAQ parity check failed for % expected IDs', v_parity_errors;
  end if;

  -- 4. Stamp policy version (idempotent: preserves any existing valid timestamp).
  update private.policy_versions v
  set human_reviewed_at = coalesce(v.human_reviewed_at, now())
  where v.id = v_version_id;

  -- 5. Stamp ONLY the exact 40 approved FAQ rows (excludes standalone non-FAQ Schedule 1 passages).
  update private.policy_sections s
  set human_reviewed_at = coalesce(s.human_reviewed_at, now())
  where s.policy_version_id = v_version_id
    and s.faq_version = c_expected_faq_version
    and s.faq_id is not null
    and s.faq_id = any(c_expected_faq_ids)
    and s.locale in ('en', 'bn');

  -- 6. In-transaction assertions BEFORE commit (auto-rolls back on any mismatch).
  select
    count(*) filter (where s.locale = 'en' and s.faq_version = c_expected_faq_version and s.faq_id is not null and s.human_reviewed_at is not null),
    count(*) filter (where s.locale = 'bn' and s.faq_version = c_expected_faq_version and s.faq_id is not null and s.human_reviewed_at is not null),
    count(*) filter (where s.faq_id is null and s.human_reviewed_at is not null)
    into v_en_approved, v_bn_approved, v_non_faq_approved
  from private.policy_sections s
  where s.policy_version_id = v_version_id;

  if v_en_approved <> 20 or v_bn_approved <> 20 then
    raise exception 'Post-update assertion failed: expected EN=20, BN=20 approved FAQs, got EN=%, BN=%',
      v_en_approved, v_bn_approved;
  end if;

  if v_non_faq_approved <> 0 then
    raise exception 'Post-update assertion failed: expected 0 approved non-FAQ passages, got %',
      v_non_faq_approved;
  end if;

  raise notice 'Approved %: EN=% FAQs, BN=% FAQs, non-FAQ approved=%',
    c_expected_faq_version, v_en_approved, v_bn_approved, v_non_faq_approved;
end
$approve_policy_v2$;

commit;
