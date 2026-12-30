create view private.session_ranges with(security_invoker=true) as
 select id,exam_plan_id,tstzrange(start_at,end_at+make_interval(mins=>planned_extra_minutes),'[)') during
 from private.exam_sessions;

create function private.eligible(plan uuid,scribe uuid,requested_slot text,existing_id uuid default null)
returns boolean language sql stable set search_path='' as $$
 select exists(
 select from private.exam_plans p join private.ceilings c using(policy_version_id,candidate_level)
 join private.policy_versions v on v.id=p.policy_version_id and v.active
 join private.education_levels maxedu on maxedu.code=c.maximum
 join private.scribe_profiles s on s.user_id=scribe
 join private.education_levels e on e.code=s.education_level
 join public.profiles u on u.id=s.user_id
 where p.id=plan and p.archived_at is null and p.schedule_complete and u.role='SCRIBE' and u.account_status='ACTIVE'
 and s.verification_status='VERIFIED' and s.discoverable and e.rank_no<=maxedu.rank_no
 and (requested_slot='PRIMARY' or (requested_slot='BACKUP' and s.backup_willing))
 and exists(select from private.session_ranges where exam_plan_id=plan)
 and not exists(select from private.session_ranges r where r.exam_plan_id=plan and
 (not exists(select from private.availability_windows w where w.scribe_user_id=scribe
 and w.district_code=p.district_code and w.during @> r.during)
 or exists(select from private.commitment_slots k where k.active and k.scribe_user_id=scribe
 and k.association_id is distinct from existing_id and k.during && r.during))))
$$;

create function public.invite_scribe(plan uuid,scribe uuid,requested_slot text,expiry timestamptz default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT'); a uuid;
begin
 perform private.throttle('invite',10);
 perform from private.exam_plans where id=plan and student_user_id=u for update;
 if not found then raise exception 'Plan unavailable'; end if;
 select id into a from private.exam_plan_scribes where exam_plan_id=plan and slot=requested_slot
 and scribe_user_id=scribe and association_status='CURRENT';
 if found then return a; end if;
 if not private.eligible(plan,scribe,requested_slot) then raise exception 'Match unavailable'; end if;
 insert into private.exam_plan_scribes(exam_plan_id,scribe_user_id,slot) values(plan,scribe,requested_slot) returning id into a;
 insert into private.invitations(association_id,expires_at) values(a,expiry);
 insert into private.conversations(association_id) values(a);
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'INVITED','nomination',a);
 return a;
end $$;

create function public.nomination_action(nomination uuid,op text) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor(); a private.exam_plan_scribes; p private.exam_plans; i private.invitations;
begin
 perform private.throttle('nomination',30);
 select x.* into p from private.exam_plans x join private.exam_plan_scribes y on y.exam_plan_id=x.id
 where y.id=nomination and u in (x.student_user_id,y.scribe_user_id) for update of x;
 if not found then raise exception 'Unavailable'; end if;
 select * into strict a from private.exam_plan_scribes where id=nomination and association_status='CURRENT' for update;
 select * into strict i from private.invitations where association_id=nomination for update;
 perform from private.scribe_profiles where user_id=a.scribe_user_id for update;
 if op='CANCEL' or (op='DECLINE' and u=a.scribe_user_id and i.status='INVITED') then
 update private.invitations set status=case when op='DECLINE' then 'DECLINED' else 'WITHDRAWN' end,
 responded_at=now() where id=i.id and status='INVITED';
 update private.commitment_slots set active=false where association_id=a.id;
 update private.exam_plan_scribes set association_status='REMOVED',ended_at=now(),end_reason=op,
 confirmation_status=case when confirmed_at is null then 'NOT_CONFIRMED' else 'CANCELLED' end where id=a.id;
 elsif op='ACCEPT' and u=a.scribe_user_id and i.status='INVITED' and
 (i.expires_at is null or i.expires_at>clock_timestamp()) and private.eligible(p.id,u,a.slot,a.id) then
 update private.invitations set status='ACCEPTED',responded_at=now() where id=i.id;
 update private.exam_plan_scribes set availability_status='AVAILABLE' where id=a.id;
 elsif op='RECHECK' and u=a.scribe_user_id and a.availability_status='RECHECK_REQUIRED'
 and i.status='ACCEPTED' and private.eligible(p.id,u,a.slot,a.id) then
 update private.exam_plan_scribes set availability_status='UNKNOWN' where id=a.id;
 elsif op='CONFIRM' and u=p.student_user_id and i.status='ACCEPTED'
 and a.availability_status in ('AVAILABLE','UNKNOWN') then
 if a.confirmation_status='CONFIRMED' and a.availability_status='AVAILABLE' then return; end if;
 if not private.eligible(p.id,a.scribe_user_id,a.slot,a.id) or
 (select count(*) from private.private_contacts where user_id in (u,a.scribe_user_id) and consent)<>2
 then raise exception 'Recheck eligibility, schedule and consent'; end if;
 update private.commitment_slots set active=false where association_id=a.id;
 insert into private.commitment_slots(exam_plan_id,association_id,scribe_user_id,exam_session_id,during)
 select p.id,a.id,a.scribe_user_id,r.id,r.during from private.session_ranges r where r.exam_plan_id=p.id
 on conflict(association_id,exam_session_id) do update set active=true,during=excluded.during;
 update private.exam_plan_scribes set confirmation_status='CONFIRMED',confirmed_at=now(),availability_status='AVAILABLE' where id=a.id;
 else raise exception 'Action unavailable'; end if;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,op,'nomination',a.id);
end $$;

create function public.reveal_contact(nomination uuid) returns text
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor(); result text;
begin
 perform private.throttle('contact_read',15);
 select peer.normalized_phone into result from private.exam_plan_scribes a
 join private.exam_plans p on p.id=a.exam_plan_id
 join private.private_contacts me on me.user_id=u and me.consent
 join private.private_contacts peer on peer.user_id in (p.student_user_id,a.scribe_user_id) and peer.user_id<>u and peer.consent
 join public.profiles other on other.id=peer.user_id and other.account_status='ACTIVE'
 join private.scribe_profiles s on s.user_id=a.scribe_user_id and s.verification_status='VERIFIED'
 where a.id=nomination and u in (p.student_user_id,a.scribe_user_id) and p.archived_at is null
 and a.association_status='CURRENT' and a.confirmation_status='CONFIRMED';
 if result is null then raise exception 'Contact unavailable'; end if;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'CONTACT_READ','nomination',nomination);
 return result;
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.invite_scribe(uuid,uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.invite_scribe(uuid,uuid,text,timestamptz) to authenticated;
revoke all on function public.nomination_action(uuid,text) from public,anon,authenticated;
grant execute on function public.nomination_action(uuid,text) to authenticated;
revoke all on function public.reveal_contact(uuid) from public,anon,authenticated;
grant execute on function public.reveal_contact(uuid) to authenticated;
