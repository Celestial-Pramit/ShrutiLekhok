-- 016. No SQL input, URLs, private notes, plan IDs or identity in assistant outputs.

create function public.search_policy(query_text text,locale_code text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('search_policy',30);
 if locale_code not in ('bn','en') or query_text is null or length(btrim(query_text)) not between 2 and 120
 then raise exception 'Invalid query' using errcode='22023'; end if;
 return coalesce((select jsonb_agg(q) from (select v.title,v.issue_date,v.source_url,s.section_ref,s.locale,s.reviewed_text
 from private.policy_sections s join private.policy_versions v on v.id=s.policy_version_id
 where v.active and v.human_reviewed_at is not null and s.human_reviewed_at is not null and s.locale=locale_code
 and exists(select from unnest(s.keywords) k where strpos(lower(query_text),lower(k))>0)
 order by s.section_ref limit 5) q),'[]');
end $$;

create function public.get_official_link() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('get_official_link',30);
 return (select jsonb_build_object('title',title,'issue_date',issue_date,'url',source_url,'section','Schedule 2')
 from private.policy_versions where applicability='BD' and active);
end $$;

create function public.check_academic_limit(candidate text,qualification text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('check_academic_limit',30);
 return coalesce((select jsonb_build_object('maximum',c.maximum,'result',case
 when e.rank_no is null or mx.rank_no is null then 'UNKNOWN' when e.rank_no<=mx.rank_no then 'WITHIN' else 'EXCEEDS' end,
 'source_url',v.source_url,'section','Schedule 1','title',v.title,'issue_date',v.issue_date,'demo_only',v.human_reviewed_at is null)
 from private.ceilings c join private.policy_versions v on v.id=c.policy_version_id and v.active and v.applicability='BD'
 left join private.education_levels e on e.code=qualification left join private.education_levels mx on mx.code=c.maximum
 where c.candidate_level=candidate),'{"result":"UNKNOWN"}');
end $$;

create function public.get_my_plan_summary(plan uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_my_plan_summary',30);
 if not exists(select from private.exam_plans where id=plan and student_user_id=u and archived_at is null)
 then raise exception 'Unavailable' using errcode='42501'; end if;
 return (select jsonb_build_object('candidate_level',p.candidate_level,'schedule_complete',p.schedule_complete,
 'submitted',p.submission_date is not null,'milestone',p.milestone_outcome,'progress',to_jsonb(g),
 'urgent',coalesce(g.milestone_date<=(now() at time zone 'Asia/Dhaka')::date and
 (p.milestone_outcome is null or p.milestone_outcome='MISSED' or g.done<g.required),false),
 'arrangements',coalesce((select jsonb_agg(jsonb_build_object('slot',slot,'confirmation',confirmation_status,
 'availability',availability_status,'student_reported_decision',authority_status))
 from private.exam_plan_scribes where exam_plan_id=plan and association_status='CURRENT'),'[]'))
 from private.exam_plans p cross join public.plan_progress(plan) g where p.id=plan and p.student_user_id=u);
end $$;

create function public.get_my_next_steps(plan uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
summary jsonb;
begin
 perform private.throttle('get_my_next_steps',30);
 summary:=public.get_my_plan_summary(plan);
 return jsonb_build_object('summary',summary,'pending',coalesce((select jsonb_agg(jsonb_build_object('phase',f.phase_key,
 'item',t.item_key,'review',t.needs_review or f.status='NEEDS_REVIEW') order by f.position,t.item_key)
 from private.timeline_phases f join private.timeline_checklist_items t on t.phase_id=f.id
 where f.exam_plan_id=plan and t.is_required and t.is_applicable and
 (t.completed_at is null or t.needs_review or f.status='NEEDS_REVIEW')),'[]'));
end $$;

create function public.get_match_availability_summary(plan uuid,requested_slot text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('get_match_availability_summary',30);
 if not exists(select from private.exam_plans where id=plan and student_user_id=u and archived_at is null)
 then raise exception 'Unavailable' using errcode='42501'; end if;
 return (select jsonb_build_object('matches',count(*),'limit',50) from public.find_scribes(plan,requested_slot));
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.search_policy(text,text) from public,anon,authenticated;
grant execute on function public.search_policy(text,text) to authenticated;
revoke all on function public.get_official_link() from public,anon,authenticated;
grant execute on function public.get_official_link() to authenticated;
revoke all on function public.check_academic_limit(text,text) from public,anon,authenticated;
grant execute on function public.check_academic_limit(text,text) to authenticated;
revoke all on function public.get_my_plan_summary(uuid) from public,anon,authenticated;
grant execute on function public.get_my_plan_summary(uuid) to authenticated;
revoke all on function public.get_my_next_steps(uuid) from public,anon,authenticated;
grant execute on function public.get_my_next_steps(uuid) to authenticated;
revoke all on function public.get_match_availability_summary(uuid,text) from public,anon,authenticated;
grant execute on function public.get_match_availability_summary(uuid,text) to authenticated;
