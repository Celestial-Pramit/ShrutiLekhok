grant execute on function public.district_bands() to anon;

create function private.band(n bigint) returns text language sql immutable set search_path='' as $$
 select case when n=0 then '0' when n>=20 then '20+' when n>=10 then '10-19' when n>=5 then '5-9' end
$$;

-- Owner-only maintenance operation. No window or subgroup parameters.
create function private.build_snapshot(mode text) returns uuid language plpgsql set search_path='' as $$
declare snapshot uuid; today_bd date:=(now() at time zone 'Asia/Dhaka')::date; period tstzrange;
begin
 period:=tstzrange(today_bd::timestamp at time zone 'Asia/Dhaka',(today_bd+14)::timestamp at time zone 'Asia/Dhaka','[)');
 insert into private.heatmap_snapshots(window_start,source_mode) values(today_bd,mode) returning id into snapshot;
 with demand as (
 select p.district_code,count(distinct p.id) n,count(distinct p.student_user_id) contributors
 from private.exam_plans p join public.profiles u on u.id=p.student_user_id
 where p.aggregate_opt_in and p.archived_at is null and u.account_status='ACTIVE'
 and exists(select from private.session_ranges r where r.exam_plan_id=p.id and r.during && period)
 and (not exists(select from private.exam_plan_scribes a where a.exam_plan_id=p.id and a.association_status='CURRENT'
 and a.confirmation_status='CONFIRMED' and a.availability_status='AVAILABLE' and a.authority_status<>'REJECTED')
 or exists(select from private.exam_plan_scribes a where a.exam_plan_id=p.id and a.association_status='CURRENT'
 and a.slot='BACKUP' and (a.confirmation_status<>'CONFIRMED' or a.availability_status<>'AVAILABLE' or a.authority_status='REJECTED')))
 group by p.district_code
 ), supply as (
 select w.district_code,count(distinct s.user_id) n from private.availability_windows w
 join private.scribe_profiles s on s.user_id=w.scribe_user_id join public.profiles u on u.id=s.user_id
 where w.during && period and s.aggregate_opt_in and s.discoverable and s.verification_status='VERIFIED'
 and u.account_status='ACTIVE' group by w.district_code
 ), stats as (
 select d.code,coalesce(x.n,0) requests,coalesce(y.n,0) available,
 (coalesce(x.contributors,0) between 1 and 4 or coalesce(y.n,0) between 1 and 4) hide
 from private.districts d left join demand x on x.district_code=d.code left join supply y on y.district_code=d.code
 )
 insert into private.heatmap_district_bands(snapshot_id,district_code,demand_band,supply_band,suppressed)
 select snapshot,code,case when not hide then private.band(requests) end,
 case when not hide then private.band(available) end,hide from stats;
 update private.heatmap_snapshots set status='PRIVACY_CHECKED' where id=snapshot;
 return snapshot;
end $$;

create function public.find_scribes(plan uuid,requested_slot text)
returns table(scribe_id uuid,display_name text,education_level text,languages text[],subjects text[],skills text[])
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('STUDENT');
begin
 perform private.throttle('search',30);
 perform from private.exam_plans where id=plan and student_user_id=u;
 if not found then raise exception 'Plan unavailable'; end if;
 return query select s.user_id,p.display_name,s.education_level,s.languages,s.subjects,s.skills
 from private.scribe_profiles s join public.profiles p on p.id=s.user_id
 where private.eligible(plan,s.user_id,requested_slot) and not exists(
 select from private.exam_plan_scribes a where a.exam_plan_id=plan and a.scribe_user_id=s.user_id and a.association_status='CURRENT')
 order by p.display_name,s.user_id limit 50;
end $$;

create function public.review_scribe(review_id uuid,outcome text) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('ADMIN'); target uuid;
begin
 perform private.throttle('review',30);
 if outcome not in ('VERIFIED','REJECTED','NEEDS_MORE_INFO') then raise exception 'Invalid review'; end if;
 update private.verifications set status=outcome,reviewed_at=now(),reviewed_by=u
 where id=review_id and status='PENDING' returning scribe_user_id into strict target;
 update private.scribe_profiles set verification_status=outcome where user_id=target;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,outcome,'verification',review_id);
end $$;

create function private.audit_admin() returns trigger language plpgsql set search_path='' as $$
begin
 insert into private.audit_events(actor,action,entity,entity_id) values(auth.uid(),new.status,'report',new.id);
 return new;
end $$;
create trigger log_moderation after update of status on private.reports for each row execute function private.audit_admin();

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.find_scribes(uuid,text) from public,anon,authenticated;
grant execute on function public.find_scribes(uuid,text) to authenticated;
revoke all on function public.review_scribe(uuid,text) from public,anon,authenticated;
grant execute on function public.review_scribe(uuid,text) to authenticated;
