-- SAFE ROLLBACK / UNPUBLICATION — UNAPPLIED
-- Reverts human_reviewed_at for bd-2025-12-10-v2 ONLY so search_policy() returns [].
-- Does NOT delete any rows, policies, or user data. Never resets the database.

begin;

do $rollback_policy_v2$
declare
  c_expected_issue_date constant date := date '2025-12-10';
  c_expected_source_url constant text := 'https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf';
  c_expected_faq_version constant text := 'bd-2025-12-10-v2';

  v_version_id uuid;
  v_remaining integer;
begin
  select v.id
    into strict v_version_id
  from private.policy_versions v
  where v.applicability = 'BD'
    and v.active = true
    and v.issue_date = c_expected_issue_date
    and v.source_url = c_expected_source_url
  for update;

  update private.policy_sections s
  set human_reviewed_at = null
  where s.policy_version_id = v_version_id
    and s.faq_version = c_expected_faq_version
    and s.faq_id is not null;

  update private.policy_versions v
  set human_reviewed_at = null
  where v.id = v_version_id;

  select count(*)
    into v_remaining
  from private.policy_sections s
  where s.policy_version_id = v_version_id
    and s.human_reviewed_at is not null;

  if v_remaining <> 0 then
    raise exception 'Rollback assertion failed: % sections remain marked reviewed', v_remaining;
  end if;
end
$rollback_policy_v2$;

commit;
