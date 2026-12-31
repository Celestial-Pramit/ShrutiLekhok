-- 021. Additive admin overview aggregates, full-history audit log filtering,
-- and student archived exam plan listing.
--
-- Security & Privacy:
--   - All functions are SECURITY DEFINER with search_path=''.
--   - Admin functions strictly call private.actor('ADMIN').
--   - Student archived plans function strictly calls private.actor('STUDENT')
--     and filters student_user_id = u and archived_at is not null.
--   - No private contact numbers, emails, or message bodies are returned.
--
-- Rollback:
--   drop function if exists public.get_admin_overview();
--   drop function if exists public.get_audit_log_filtered(text, text, integer);
--   drop function if exists public.get_my_archived_plans();

create or replace function public.get_admin_overview() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('ADMIN');
begin
 perform private.throttle('get_admin_overview',30);
 return jsonb_build_object(
  'pending_verifications', (
   select count(*)::integer
   from private.verifications
   where status='PENDING'
  ),
  'open_reports', (
   select count(*)::integer
   from private.reports
   where status not in ('RESOLVED','DISMISSED')
  ),
  'total_audit_events', (
   select count(*)::integer
   from private.audit_events
  )
 );
end $$;

create or replace function public.get_audit_log_filtered(
 action_filter text default null,
 entity_filter text default null,
 page_offset integer default 0
) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=private.actor('ADMIN');
 a_pat text:=case when action_filter is not null and btrim(action_filter)<>'' then '%'||btrim(action_filter)||'%' else null end;
 e_pat text:=case when entity_filter is not null and btrim(entity_filter)<>'' then '%'||btrim(entity_filter)||'%' else null end;
begin
 perform private.throttle('get_audit_log_filtered',30);
 return coalesce((select jsonb_agg(q order by q.occurred_at desc, q.id desc) from (
  select id, actor, action, entity, entity_id, occurred_at
  from private.audit_events
  where (a_pat is null or action ilike a_pat)
    and (e_pat is null or entity ilike e_pat)
  order by occurred_at desc, id desc
  limit 50 offset greatest(0, page_offset)
 ) q),'[]');
end $$;

create or replace function public.get_my_archived_plans() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_my_archived_plans',30);
 return coalesce((select jsonb_agg(jsonb_build_object(
  'id', p.id,
  'exam_name', p.exam_name,
  'candidate_level', p.candidate_level,
  'district_code', p.district_code,
  'archived_at', p.archived_at,
  'created_at', p.created_at
 ) order by p.archived_at desc)
 from private.exam_plans p
 where p.student_user_id=u
   and p.archived_at is not null),'[]');
end $$;

revoke all on function public.get_admin_overview() from public,anon,authenticated;
grant execute on function public.get_admin_overview() to authenticated;
revoke all on function public.get_audit_log_filtered(text,text,integer) from public,anon,authenticated;
grant execute on function public.get_audit_log_filtered(text,text,integer) to authenticated;
revoke all on function public.get_my_archived_plans() from public,anon,authenticated;
grant execute on function public.get_my_archived_plans() to authenticated;
