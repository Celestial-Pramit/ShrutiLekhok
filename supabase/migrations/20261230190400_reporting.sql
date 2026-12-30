create function public.report_decision(nomination uuid,decision text,reason text default null)
returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT'); previous text;
begin
 perform private.throttle('decision',15);
 select a.authority_status into strict previous from private.exam_plan_scribes a
 join private.exam_plans p on p.id=a.exam_plan_id where p.student_user_id=u and a.id=nomination
 and a.association_status='CURRENT' and a.confirmation_status='CONFIRMED' for update of p,a;
 if previous=decision then return; end if;
 insert into private.authority_decision_events(association_id,old_status,new_status,reported_by,note)
 values(nomination,previous,decision,u,reason);
 update private.exam_plan_scribes set authority_status=decision,authority_reported_at=now() where id=nomination;
 if decision<>'APPROVED' then
 update private.scribe_help_reports set revoked_at=now() where association_id=nomination and revoked_at is null;
 end if;
end $$;

create function public.report_help(plan uuid,nomination uuid) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT'); prior uuid;
begin
 perform private.throttle('help',10);
 perform from private.exam_plans where id=plan and student_user_id=u for update;
 if not found then raise exception 'Plan unavailable'; end if;
 select association_id into prior from private.scribe_help_reports where exam_plan_id=plan and revoked_at is null;
 if prior is not distinct from nomination then return; end if;
 if nomination is not null and not exists(
 select from private.exam_plan_scribes a join private.exam_plans p on p.id=a.exam_plan_id
 where p.id=plan and a.id=nomination and p.schedule_complete and a.association_status='CURRENT'
 and a.confirmation_status='CONFIRMED' and a.availability_status='AVAILABLE' and a.authority_status='APPROVED'
 and a.scribe_user_id<>u and (select max(upper(during)) from private.session_ranges where exam_plan_id=plan)<=now()
 and a.confirmed_at <= (select min(lower(during)) from private.session_ranges where exam_plan_id=plan))
 then raise exception 'No completed eligible arrangement'; end if;
 update private.scribe_help_reports set revoked_at=now() where exam_plan_id=plan and revoked_at is null;
 if nomination is not null then
 insert into private.scribe_help_reports(exam_plan_id,association_id,reported_by) values(plan,nomination,u);
 end if;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'HELP_REPORT_CHANGED','plan',plan);
end $$;

create function public.my_impact() returns table(students_helped bigint,badge text)
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 return query with totals as (
 select count(distinct p.student_user_id) n from private.scribe_help_reports h
 join private.exam_plan_scribes a on a.id=h.association_id join private.exam_plans p on p.id=h.exam_plan_id
 where a.scribe_user_id=u and h.revoked_at is null and h.reported_by=p.student_user_id)
 select n,case when n>=100 then 'Beacon of Hope' when n>=50 then 'Community Hero'
 when n>=25 then 'Inclusion Advocate' when n>=10 then 'Voice Champion'
 when n>=5 then 'Helping Hand' when n>=1 then 'First Contribution' end from totals;
end $$;

create function private.invalidate_schedule() returns trigger language plpgsql set search_path='' as $$
declare plan uuid;
begin
 if tg_op='DELETE' then plan:=old.exam_plan_id; else plan:=new.exam_plan_id; end if;
 perform from private.exam_plans where id=plan for update;
 update private.exam_plan_scribes set availability_status='RECHECK_REQUIRED'
 where exam_plan_id=plan and association_status='CURRENT' and availability_status in ('AVAILABLE','UNKNOWN');
 update private.timeline_checklist_items set needs_review=true where completed_at is not null and
 phase_id in(select id from private.timeline_phases where exam_plan_id=plan);
 update private.timeline_phases set status='NEEDS_REVIEW' where exam_plan_id=plan and status='COMPLETED';
 update private.exam_plans set milestone_outcome=null where id=plan;
 return null;
end $$;
create trigger schedule_changed after insert or update or delete on private.exam_sessions
 for each row execute function private.invalidate_schedule();

create function public.plan_progress(plan uuid)
returns table(done bigint,required bigint,milestone_date date,reported_ready boolean)
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 return query select counts.n,counts.total,
 (select (min(start_at) at time zone 'Asia/Dhaka')::date-7 from private.exam_sessions where exam_plan_id=p.id),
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

create function public.district_bands() returns table(district_code text,window_start date,window_end date,
 calculated_at timestamptz,source_mode text,demand_band text,supply_band text,gap_band text,suppressed boolean)
language sql stable security definer set search_path='' as $$
 select b.district_code,s.window_start,s.window_end,s.calculated_at,s.source_mode,b.demand_band,b.supply_band,
 case when b.suppressed then null when b.demand_band=b.supply_band then 'SIMILAR'
 when split_part(b.demand_band,'-',1)='20+' or b.supply_band='0' or
 (b.demand_band='10-19' and b.supply_band='5-9') then 'DEMAND_HIGHER' else 'SUPPLY_HIGHER' end,b.suppressed
 from private.heatmap_snapshots s join private.heatmap_district_bands b on b.snapshot_id=s.id where s.status='PUBLISHED'
$$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.report_decision(uuid,text,text) from public,anon,authenticated;
grant execute on function public.report_decision(uuid,text,text) to authenticated;
revoke all on function public.report_help(uuid,uuid) from public,anon,authenticated;
grant execute on function public.report_help(uuid,uuid) to authenticated;
revoke all on function public.my_impact() from public,anon,authenticated;
grant execute on function public.my_impact() to authenticated;
revoke all on function public.plan_progress(uuid) from public,anon,authenticated;
grant execute on function public.plan_progress(uuid) to authenticated;
revoke all on function public.district_bands() from public,anon,authenticated;
grant execute on function public.district_bands() to authenticated;
