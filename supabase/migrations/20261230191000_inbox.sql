-- 011. No applicant identity, contacts, precise locations, entered exam names or accommodation notes.
create view private.invitation_summary with(security_invoker=true) as
 select a.id association_id,i.id invitation_id,c.id conversation_id,a.slot,a.association_status,
 case when i.status='INVITED' and i.expires_at<=now() then 'EXPIRED' else i.status end invitation_status,
 i.sent_at,i.expires_at,i.responded_at,a.confirmation_status,a.availability_status,a.authority_status,
 a.authority_reported_at,p.candidate_level,p.district_code,a.scribe_user_id,p.student_user_id,p.id plan_id
 from private.exam_plan_scribes a join private.exam_plans p on p.id=a.exam_plan_id
 join private.invitations i on i.association_id=a.id left join private.conversations c on c.association_id=a.id;
revoke all on private.invitation_summary from public,anon,authenticated;

create function private.retire_expired(pid uuid) returns integer language plpgsql set search_path='' as $$
declare n integer;
begin
 with retired as (
 update private.invitations i set status='EXPIRED' from private.exam_plan_scribes a
 where a.exam_plan_id=pid and a.association_status='CURRENT' and i.association_id=a.id
 and i.status='INVITED' and i.expires_at<=clock_timestamp() returning i.association_id
 ), ended as (
 update private.exam_plan_scribes set association_status='REMOVED',ended_at=now(),end_reason='EXPIRED'
 where id in(select association_id from retired) returning id)
 insert into private.audit_events(actor,action,entity,entity_id) select auth.uid(),'EXPIRED','nomination',id from ended;
 get diagnostics n=row_count;
 return n;
end $$;

create or replace function public.invite_scribe(plan uuid,scribe uuid,requested_slot text,expiry timestamptz default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT'); a uuid;
begin
 perform private.throttle('invite',10);
 perform private.require_plan(plan,u);
 perform private.retire_expired(plan);
 select id into a from private.exam_plan_scribes where exam_plan_id=plan and slot=requested_slot
 and scribe_user_id=scribe and association_status='CURRENT';
 if found then return a; end if;
 if expiry is not null and (not isfinite(expiry) or expiry<=clock_timestamp()) then raise exception 'Invalid expiry' using errcode='22023'; end if;
 perform from private.scribe_profiles where user_id=scribe for update;
 if not private.eligible(plan,scribe,requested_slot) then raise exception 'Match unavailable' using errcode='PT409'; end if;
 insert into private.exam_plan_scribes(exam_plan_id,scribe_user_id,slot) values(plan,scribe,requested_slot) returning id into a;
 insert into private.invitations(association_id,expires_at) values(a,expiry);
 insert into private.conversations(association_id) values(a);
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'INVITED','nomination',a);
 return a;
end $$;

create function public.get_my_invitations(page_offset integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('get_my_invitations',30);
 return coalesce((select jsonb_agg(to_jsonb(q)-array['student_user_id','scribe_user_id','plan_id'])
 from (select * from private.invitation_summary where scribe_user_id=u order by sent_at desc,association_id
 limit 50 offset greatest(page_offset,0)) q),'[]');
end $$;

create function public.get_plan_nominations(plan uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_plan_nominations',30);
 return coalesce((select jsonb_agg((to_jsonb(q)-'student_user_id')||jsonb_build_object('display_name',p.display_name)
 order by q.sent_at desc) from private.invitation_summary q join public.profiles p on p.id=q.scribe_user_id
 where q.student_user_id=u and q.plan_id=plan),'[]');
end $$;

create function public.get_invitation_details(nomination uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('get_invitation_details',30);
 return (select (to_jsonb(q)-array['student_user_id','scribe_user_id','plan_id'])||
 jsonb_build_object('sessions',case when q.association_status='CURRENT' and q.invitation_status<>'EXPIRED'
 then private.sessions(q.plan_id) else '[]'::jsonb end) from private.invitation_summary q
 where q.association_id=nomination and u in(q.student_user_id,q.scribe_user_id));
end $$;

create function public.expire_invitations(plan uuid) returns integer
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('expire_invitations',30);
 perform private.require_plan(plan,u);
 return private.retire_expired(plan);
end $$;

create function public.replace_scribe(nomination uuid,new_scribe uuid,expiry timestamptz default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
a private.exam_plan_scribes; pid uuid; fresh uuid;
begin
 perform private.throttle('replace_scribe',10);
 select p.id into strict pid from private.exam_plans p join private.exam_plan_scribes x on x.exam_plan_id=p.id
 where x.id=nomination and p.student_user_id=u and p.archived_at is null for update of p;
 select * into strict a from private.exam_plan_scribes where id=nomination for update;
 if a.association_status='REPLACED' then
 select id into strict fresh from private.exam_plan_scribes where exam_plan_id=pid and slot=a.slot
 and association_status='CURRENT' and scribe_user_id=new_scribe;
 return fresh;
 end if;
 if a.association_status<>'CURRENT' or a.scribe_user_id=new_scribe then raise exception 'Invalid replacement' using errcode='PT409'; end if;
 perform public.nomination_action(nomination,'CANCEL');
 update private.exam_plan_scribes set association_status='REPLACED',end_reason='REPLACED' where id=nomination;
 fresh:=public.invite_scribe(pid,new_scribe,a.slot,expiry);
 update private.timeline_checklist_items set needs_review=true where completed_at is not null and phase_id in
 (select id from private.timeline_phases where exam_plan_id=pid);
 update private.timeline_phases set status='NEEDS_REVIEW' where exam_plan_id=pid and status='COMPLETED';
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'REPLACED','nomination',nomination);
 return fresh;
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.get_my_invitations(integer) from public,anon,authenticated;
grant execute on function public.get_my_invitations(integer) to authenticated;
revoke all on function public.get_plan_nominations(uuid) from public,anon,authenticated;
grant execute on function public.get_plan_nominations(uuid) to authenticated;
revoke all on function public.get_invitation_details(uuid) from public,anon,authenticated;
grant execute on function public.get_invitation_details(uuid) to authenticated;
revoke all on function public.expire_invitations(uuid) from public,anon,authenticated;
grant execute on function public.expire_invitations(uuid) to authenticated;
revoke all on function public.replace_scribe(uuid,uuid,timestamptz) from public,anon,authenticated;
grant execute on function public.replace_scribe(uuid,uuid,timestamptz) to authenticated;
