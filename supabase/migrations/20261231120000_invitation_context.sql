-- 019. Extend public.get_my_invitations with privacy-safe examination timing summary.
-- Preserves all privacy boundaries: omits student identity, plan ID, custom exam name, and location.
-- Only attaches active (removed_at is null) session timing when association_status='CURRENT'
-- and invitation_status<>'EXPIRED'.
--
-- Timing semantics:
--   last_session_end = max(end_at + planned_extra_minutes) across active sessions
--                      (effective final commitment time, matching private.session_ranges).
--   total_extra_minutes = sum(planned_extra_minutes) across active sessions.
--
-- Rollback:
--   Restore the 20261230191000_inbox.sql definition of public.get_my_invitations(integer).

create or replace function public.get_my_invitations(page_offset integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('get_my_invitations',30);
 return coalesce((select jsonb_agg(
  (to_jsonb(q)-array['student_user_id','scribe_user_id','plan_id'])
  || jsonb_build_object(
   'session_count', case
    when q.association_status='CURRENT' and q.invitation_status<>'EXPIRED'
    then coalesce(s.session_count,0)
    else 0
   end,
   'first_session_start', case
    when q.association_status='CURRENT' and q.invitation_status<>'EXPIRED'
    then s.first_session_start
    else null
   end,
   'last_session_end', case
    when q.association_status='CURRENT' and q.invitation_status<>'EXPIRED'
    then s.last_session_end
    else null
   end,
   'total_extra_minutes', case
    when q.association_status='CURRENT' and q.invitation_status<>'EXPIRED'
    then coalesce(s.total_extra_minutes,0)
    else 0
   end
  )
 )
 from (
  select * from private.invitation_summary
  where scribe_user_id=u
  order by sent_at desc, association_id
  limit 50 offset greatest(page_offset,0)
 ) q
 left join lateral (
  select
   count(*)::integer as session_count,
   min(es.start_at) as first_session_start,
   max(es.end_at + make_interval(mins => es.planned_extra_minutes)) as last_session_end,
   coalesce(sum(es.planned_extra_minutes),0)::integer as total_extra_minutes
  from private.exam_sessions es
  where es.exam_plan_id=q.plan_id
    and es.removed_at is null
 ) s on true),'[]');
end $$;

revoke all on function public.get_my_invitations(integer) from public,anon,authenticated;
grant execute on function public.get_my_invitations(integer) to authenticated;
