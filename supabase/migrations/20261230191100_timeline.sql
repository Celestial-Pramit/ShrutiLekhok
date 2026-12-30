-- 012. Snapshot version 2 guide on plan creation.
alter table private.timeline_phases add column position smallint;
create function private.init_timeline() returns trigger language plpgsql set search_path='' as $$
declare t record; phase uuid;
begin
 for t in select * from (values
 (1,'SCRIBE_SELECTION','confirm','Confirm a scribe'),
 (2,'MEETING_AND_INFORMATION','meet','Meet and collect required details'),
 (3,'OFFICIAL_FORM_PREPARATION','form','Complete the original Schedule 2 form independently'),
 (4,'APPLICATION_READY','documents','Check supporting documents'),
 (5,'APPLICATION_SUBMITTED','receipt','Check your submission record'),
 (6,'AUTHORITY_DECISION','decision','Check each reported decision'),
 (7,'FINAL_ARRANGEMENTS','centre','Check centre notification with the authority'),
 (8,'EXAM_READY','final','Reconfirm attendance and final arrangements')
 ) d(pos,key,item,label) loop
 insert into private.timeline_phases(exam_plan_id,phase_key,definition_version,position)
 values(new.id,t.key,2,t.pos) returning id into phase;
 insert into private.timeline_checklist_items(phase_id,item_key,label_snapshot) values(phase,t.item,t.label);
 if t.pos=1 then
 insert into private.timeline_checklist_items(phase_id,item_key,label_snapshot,is_required)
 values(phase,'backup','Consider a backup',false);
 end if;
 end loop;
 return new;
end $$;
create trigger new_plan_timeline after insert on private.exam_plans for each row execute function private.init_timeline();

create function private.flag_phases(pid uuid,first_pos integer) returns void language plpgsql set search_path='' as $$
begin
 update private.timeline_checklist_items set needs_review=true where completed_at is not null and phase_id in
 (select id from private.timeline_phases where exam_plan_id=pid and position>=first_pos);
 update private.timeline_phases set status='NEEDS_REVIEW' where exam_plan_id=pid and position>=first_pos and status='COMPLETED';
end $$;
create function private.nomination_changed() returns trigger language plpgsql set search_path='' as $$
begin
 if new.authority_status is distinct from old.authority_status then
 perform private.flag_phases(new.exam_plan_id,6);
 elsif new.confirmation_status is distinct from old.confirmation_status then
 perform private.flag_phases(new.exam_plan_id,1);
 elsif new.availability_status='RECHECK_REQUIRED' then
 perform private.flag_phases(new.exam_plan_id,7);
 end if;
 return new;
end $$;
create trigger nomination_review after update on private.exam_plan_scribes for each row execute function private.nomination_changed();

create function public.get_timeline(plan uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_timeline',30);
 perform private.require_plan(plan,u);
 return (select coalesce(jsonb_agg(jsonb_build_object('id',f.id,'phase_key',f.phase_key,'status',f.status,
 'completed_at',f.completed_at,'position',f.position,'items',(select jsonb_agg(to_jsonb(t)-'phase_id' order by t.is_required desc,t.item_key)
 from private.timeline_checklist_items t where t.phase_id=f.id)) order by f.position),'[]')
 from private.timeline_phases f where f.exam_plan_id=plan);
end $$;

create function public.set_checklist_item(plan uuid,item uuid,done boolean) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
phase uuid;
begin
 perform private.throttle('set_checklist_item',90);
 perform private.require_plan(plan,u);
 if done is null then raise exception 'Missing state' using errcode='22023'; end if;
 select f.id into strict phase from private.timeline_phases f join private.timeline_checklist_items t on t.phase_id=f.id
 where f.exam_plan_id=plan and t.id=item and t.is_applicable;
 update private.timeline_checklist_items set completed_at=case when done then now() end,needs_review=false
 where id=item and (needs_review or (completed_at is not null)<>done);
 if not found then return; end if;
 update private.timeline_phases set status='IN_PROGRESS',completed_at=null,completed_by=null where id=phase;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,case when done then 'CHECK' else 'UNCHECK' end,'item',item);
end $$;

create function public.set_phase_complete(plan uuid,phase uuid,done boolean) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
state text;
begin
 perform private.throttle('set_phase_complete',30);
 perform private.require_plan(plan,u);
 select status into strict state from private.timeline_phases where id=phase and exam_plan_id=plan;
 if done is null then raise exception 'Missing state' using errcode='22023'; end if;
 if (done and state='COMPLETED') or (not done and state='IN_PROGRESS') then return; end if;
 if done and exists(select from private.timeline_checklist_items where phase_id=phase and is_applicable and is_required
 and (needs_review or completed_at is null)) then raise exception 'Checklist incomplete' using errcode='PT409'; end if;
 if not done then update private.timeline_checklist_items set needs_review=true where phase_id=phase and completed_at is not null; end if;
 update private.timeline_phases set status=case when done then 'COMPLETED' else 'IN_PROGRESS' end,
 completed_at=case when done then now() end,completed_by=case when done then u end where id=phase;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,case when done then 'COMPLETE' else 'REOPEN' end,'phase',phase);
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.get_timeline(uuid) from public,anon,authenticated;
grant execute on function public.get_timeline(uuid) to authenticated;
revoke all on function public.set_checklist_item(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.set_checklist_item(uuid,uuid,boolean) to authenticated;
revoke all on function public.set_phase_complete(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.set_phase_complete(uuid,uuid,boolean) to authenticated;
