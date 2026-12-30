-- 010. Retain historical bookings when sessions are removed.
alter table private.exam_sessions add column removed_at timestamptz;
create or replace view private.session_ranges with(security_invoker=true) as
 select id,exam_plan_id,tstzrange(start_at,end_at+make_interval(mins=>planned_extra_minutes),'[)') during
 from private.exam_sessions where removed_at is null;

create table private.session_history(
 event_id bigint generated always as identity primary key, session_id uuid not null references private.exam_sessions,
 previous_start timestamptz not null,previous_end timestamptz not null,previous_extra integer not null,
 changed_at timestamptz not null default now(),changed_by uuid references public.profiles
);
alter table private.session_history enable row level security;
revoke all on private.session_history from public,anon,authenticated;
create function private.save_session() returns trigger language plpgsql set search_path='' as $$
begin
 insert into private.session_history(session_id,previous_start,previous_end,previous_extra,changed_by)
 values(old.id,old.start_at,old.end_at,old.planned_extra_minutes,auth.uid());
 return new;
end $$;
create trigger save_previous before update on private.exam_sessions for each row execute function private.save_session();

create function private.require_plan(pid uuid,owner_id uuid) returns void language plpgsql set search_path='' as $$
begin
 perform from private.exam_plans where id=pid and student_user_id=owner_id and archived_at is null for update;
 if not found then raise exception 'Unavailable' using errcode='42501'; end if;
end $$;
create function private.sessions(pid uuid) returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'start_at',start_at,'end_at',end_at,
 'planned_extra_minutes',planned_extra_minutes) order by start_at),'[]')
 from private.exam_sessions where exam_plan_id=pid and removed_at is null
$$;

-- Whitelist writable plan attributes. No ownership, approval or submission fields.
create function private.save_plan(owner_id uuid,pid uuid,details jsonb) returns uuid
language plpgsql set search_path='' as $$
declare p private.exam_plans; saved uuid; old_district text; old_level text;
begin
 if details is null or jsonb_typeof(details)<>'object' or length(details::text)>5000 or
 details-array['candidate_level','exam_type','exam_name','exam_authority','exam_board','district_code',
 'centre_name','exam_location','accommodation_requests','aggregate_opt_in','schedule_complete']::text[] <> '{}'::jsonb
 then raise exception 'Invalid plan fields' using errcode='22023'; end if;
 if pid is not null then
 perform private.require_plan(pid,owner_id);
 select * into strict p from private.exam_plans where id=pid;
 old_district:=p.district_code; old_level:=p.candidate_level;
 else
 select id into strict p.policy_version_id from private.policy_versions
 where applicability='BD' and issue_date='2025-12-10';
 p.aggregate_opt_in:=false; p.schedule_complete:=false;
 end if;
 p:=jsonb_populate_record(p,details);
 if exists(select from unnest(array[p.exam_type,p.exam_name,p.exam_authority]) x
 where x is null or length(btrim(x)) not between 1 and 160) or cardinality(p.accommodation_requests)>16
 then raise exception 'Invalid plan details' using errcode='22023'; end if;
 if pid is null then
 insert into private.exam_plans(student_user_id,policy_version_id,candidate_level,exam_type,exam_name,exam_authority,
 exam_board,district_code,centre_name,exam_location,accommodation_requests,aggregate_opt_in,schedule_complete)
 values(owner_id,p.policy_version_id,p.candidate_level,p.exam_type,p.exam_name,p.exam_authority,p.exam_board,
 p.district_code,p.centre_name,p.exam_location,p.accommodation_requests,p.aggregate_opt_in,p.schedule_complete)
 returning id into saved;
 else
 update private.exam_plans set candidate_level=p.candidate_level,exam_type=p.exam_type,exam_name=p.exam_name,
 exam_authority=p.exam_authority,exam_board=p.exam_board,district_code=p.district_code,centre_name=p.centre_name,
 exam_location=p.exam_location,accommodation_requests=p.accommodation_requests,aggregate_opt_in=p.aggregate_opt_in,
 schedule_complete=p.schedule_complete where id=pid returning id into saved;
 if old_district<>p.district_code or old_level<>p.candidate_level or not p.schedule_complete then
 update private.exam_plan_scribes set availability_status='RECHECK_REQUIRED' where exam_plan_id=pid and association_status='CURRENT';
 update private.timeline_checklist_items set needs_review=true where completed_at is not null and phase_id in
 (select id from private.timeline_phases where exam_plan_id=pid);
 end if;
 end if;
 insert into private.audit_events(actor,action,entity,entity_id) values(owner_id,'SAVED','plan',saved);
 return saved;
end $$;
create or replace function public.plan_progress(plan uuid)
returns table(done bigint,required bigint,milestone_date date,reported_ready boolean)
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 return query select counts.n,counts.total,
 (select (min(start_at) at time zone 'Asia/Dhaka')::date-7 from private.exam_sessions where removed_at is null and exam_plan_id=p.id),
 counts.total>0 and counts.n=counts.total and p.milestone_outcome is not null and p.submission_date is not null
 and exists(select from private.exam_plan_scribes a where a.exam_plan_id=p.id and a.association_status='CURRENT'
 and a.confirmation_status='CONFIRMED' and a.authority_status='APPROVED' and a.availability_status='AVAILABLE'
 and private.eligible(p.id,a.scribe_user_id,a.slot,a.id)
 and not exists(select from private.session_ranges r where r.exam_plan_id=p.id and not exists(
 select from private.commitment_slots k where k.association_id=a.id and k.active and k.exam_session_id=r.id and k.during=r.during)))
 from private.exam_plans p cross join lateral (
 select count(*) filter(where t.completed_at is not null and not t.needs_review and f.status<>'NEEDS_REVIEW') n,
 count(*) total from private.timeline_phases f join private.timeline_checklist_items t on f.id=t.phase_id
 where f.exam_plan_id=p.id and t.is_required and t.is_applicable) counts
 where p.id=plan and p.student_user_id=u;
end $$;


create function public.create_exam_plan(details jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('create_exam_plan',10);
 return private.save_plan(u,null,details);
end $$;

create function public.update_exam_plan(plan uuid,details jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('update_exam_plan',30);
 if plan is null then raise exception 'Plan required'; end if;
 return private.save_plan(u,plan,details);
end $$;

create function public.get_my_exam_plans() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_my_exam_plans',30);
 return coalesce((select jsonb_agg(q) from (select id,exam_name,candidate_level,district_code,schedule_complete,created_at
 from private.exam_plans where student_user_id=u and archived_at is null order by created_at desc) q),'[]');
end $$;

create function public.get_exam_plan(plan uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_exam_plan',30);
 return (select (to_jsonb(p)-'student_user_id')||jsonb_build_object('sessions',private.sessions(p.id))
 from private.exam_plans p where id=plan and student_user_id=u);
end $$;

create function public.archive_exam_plan(plan uuid) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('archive_exam_plan',30);
 perform private.require_plan(plan,u);
 if exists(select from private.exam_plan_scribes where exam_plan_id=plan and association_status='CURRENT')
 then raise exception 'Cancel current nominations first' using errcode='PT409'; end if;
 update private.exam_plans set archived_at=now() where id=plan;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'ARCHIVED','plan',plan);
end $$;

create function public.upsert_exam_session(plan uuid,starts timestamptz,ends timestamptz,extra_minutes integer default 0,session_id uuid default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
saved uuid;
begin
 perform private.throttle('upsert_exam_session',30);
 perform private.require_plan(plan,u);
 if starts is null or ends is null or not isfinite(starts) or not isfinite(ends) or starts>=ends or extra_minutes<0
 then raise exception 'Invalid session' using errcode='22023'; end if;
 if session_id is null then
 select id into saved from private.exam_sessions where exam_plan_id=plan and removed_at is null
 and start_at=starts and end_at=ends and planned_extra_minutes=extra_minutes;
 if found then return saved; end if;
 end if;
 if exists(select from private.session_ranges where exam_plan_id=plan and id is distinct from session_id
 and during && tstzrange(starts,ends+make_interval(mins=>extra_minutes))) then
 raise exception 'Overlapping sessions' using errcode='23P01'; end if;
 if session_id is null then
 insert into private.exam_sessions(exam_plan_id,start_at,end_at,planned_extra_minutes)
 values(plan,starts,ends,extra_minutes) returning id into saved;
 else
 if exists(select from private.exam_sessions where id=session_id and exam_plan_id=plan and removed_at is null
 and start_at=starts and end_at=ends and planned_extra_minutes=extra_minutes) then return session_id; end if;
 update private.exam_sessions set start_at=starts,end_at=ends,planned_extra_minutes=extra_minutes
 where id=session_id and exam_plan_id=plan and removed_at is null returning id into strict saved;
 end if;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'SAVED','session',saved);
 return saved;
end $$;

create function public.remove_exam_session(plan uuid,session_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('remove_exam_session',30);
 perform private.require_plan(plan,u);
 update private.exam_sessions set removed_at=now() where id=session_id and exam_plan_id=plan and removed_at is null;
 if not found then raise exception 'Unavailable' using errcode='42501'; end if;
 update private.exam_plans set schedule_complete=false where id=plan;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'REMOVED','session',session_id);
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.create_exam_plan(jsonb) from public,anon,authenticated;
grant execute on function public.create_exam_plan(jsonb) to authenticated;
revoke all on function public.update_exam_plan(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.update_exam_plan(uuid,jsonb) to authenticated;
revoke all on function public.get_my_exam_plans() from public,anon,authenticated;
grant execute on function public.get_my_exam_plans() to authenticated;
revoke all on function public.get_exam_plan(uuid) from public,anon,authenticated;
grant execute on function public.get_exam_plan(uuid) to authenticated;
revoke all on function public.archive_exam_plan(uuid) from public,anon,authenticated;
grant execute on function public.archive_exam_plan(uuid) to authenticated;
revoke all on function public.upsert_exam_session(uuid,timestamptz,timestamptz,integer,uuid) from public,anon,authenticated;
grant execute on function public.upsert_exam_session(uuid,timestamptz,timestamptz,integer,uuid) to authenticated;
revoke all on function public.remove_exam_session(uuid,uuid) from public,anon,authenticated;
grant execute on function public.remove_exam_session(uuid,uuid) to authenticated;
