-- 014. Manual reports only. Audit metadata excludes free text.

create function public.report_submission(plan uuid,submitted_on date,office text default null,method text default null,reference_no text default null) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('report_submission',30);
 perform private.require_plan(plan,u);
 if submitted_on>(now() at time zone 'Asia/Dhaka')::date or not isfinite(submitted_on) or
 length(office)>160 or length(method)>80 or length(reference_no)>120 then raise exception 'Invalid submission' using errcode='22023'; end if;
 if submitted_on is null then office:=null; method:=null; reference_no:=null; end if;
 update private.exam_plans set submission_date=submitted_on,submission_office=office,submission_method=method,submission_reference=reference_no
 where id=plan and (submission_date,submission_office,submission_method,submission_reference) is distinct from (submitted_on,office,method,reference_no);
 if not found then return; end if;
 perform private.flag_phases(plan,5);
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'STUDENT_REPORTED_SUBMISSION','plan',plan);
end $$;

create function public.report_milestone(plan uuid,outcome text) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('report_milestone',30);
 perform private.require_plan(plan,u);
 update private.exam_plans set milestone_outcome=outcome where id=plan and milestone_outcome is distinct from outcome;
 if not found then return; end if;
 perform private.flag_phases(plan,7);
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'STUDENT_REPORTED_MILESTONE','plan',plan);
end $$;

create function public.report_accommodation(plan uuid,outcome text) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('report_accommodation',30);
 perform private.require_plan(plan,u);
 if outcome not in ('PENDING','APPROVED','PARTIAL','REJECTED','NOT_APPLICABLE') then raise exception 'Invalid outcome' using errcode='22023'; end if;
 update private.exam_plans set reported_accommodation_outcome=outcome where id=plan and reported_accommodation_outcome is distinct from outcome;
 if not found then return; end if;
 perform private.flag_phases(plan,7);
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'STUDENT_REPORTED_ACCOMMODATION','plan',plan);
end $$;

create function public.get_decision_history(nomination uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_decision_history',30);
 return coalesce((select jsonb_agg(jsonb_build_object('old_status',e.old_status,'new_status',e.new_status,
 'reported_at',e.reported_at,'source',e.source,'note',e.note) order by e.reported_at desc)
 from private.authority_decision_events e join private.exam_plan_scribes a on a.id=e.association_id
 join private.exam_plans p on p.id=a.exam_plan_id where p.student_user_id=u and a.id=nomination),'[]');
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.report_submission(uuid,date,text,text,text) from public,anon,authenticated;
grant execute on function public.report_submission(uuid,date,text,text,text) to authenticated;
revoke all on function public.report_milestone(uuid,text) from public,anon,authenticated;
grant execute on function public.report_milestone(uuid,text) to authenticated;
revoke all on function public.report_accommodation(uuid,text) from public,anon,authenticated;
grant execute on function public.report_accommodation(uuid,text) to authenticated;
revoke all on function public.get_decision_history(uuid) from public,anon,authenticated;
grant execute on function public.get_decision_history(uuid) to authenticated;
