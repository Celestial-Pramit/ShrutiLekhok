-- 008. Only owner/admin projections. Reverify changed qualifications.
create function private.checked_labels(labels text[]) returns text[] language plpgsql immutable set search_path='' as $$
begin
 if labels is null or cardinality(labels)>16 or array_ndims(labels)>1 or exists(
 select from unnest(labels) x where x is null or length(btrim(x)) not between 1 and 48
 or x ~* '([0-9০-৯][ .()+-]*){6}|@|https?:|www[.]|wa[.]me|[[:cntrl:]]')
 then raise exception 'Invalid labels' using errcode='22023'; end if;
 return labels;
end $$;

create function private.mark_stale(sid uuid) returns void language sql set search_path='' as $$
 update private.exam_plan_scribes a set availability_status='RECHECK_REQUIRED'
 where a.scribe_user_id=sid and a.association_status='CURRENT'
 and exists(select from private.invitations i where i.association_id=a.id and i.status='ACCEPTED')
 and not private.eligible(a.exam_plan_id,sid,a.slot,a.id)
$$;

-- Reject contact patterns on both signup and later public name edits.
create function private.check_name() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform private.checked_labels(array[new.display_name]);
 return new;
end $$;
create trigger check_display before insert or update of display_name on public.profiles
 for each row execute function private.check_name();

create function public.get_my_scribe_profile() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('get_my_scribe_profile',30);
 return (select to_jsonb(s)-'user_id' from private.scribe_profiles s where user_id=u);
end $$;

create function public.get_my_contact() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('get_my_contact',30);
 return (select jsonb_build_object('phone',normalized_phone,'consent',consent) from private.private_contacts where user_id=u);
end $$;

create function public.upsert_scribe_profile(education text,district text,institution text,langs text[],subjects_list text[],skills_list text[],backup boolean,opt_in boolean,visible boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
old_profile private.scribe_profiles;
begin
 perform private.throttle('upsert_scribe_profile',30);
 perform from public.profiles where id=u for update;
 select * into old_profile from private.scribe_profiles where user_id=u for update;
 if length(institution)>150 then raise exception 'Invalid institution'; end if;
 if old_profile.verification_status='PENDING' and
 (old_profile.education_level,old_profile.institution_name) is distinct from (education,institution)
 then raise exception 'Review pending' using errcode='PT409'; end if;
 insert into private.scribe_profiles as s(user_id,education_level,district_code,institution_name,languages,subjects,skills,backup_willing,aggregate_opt_in,discoverable)
 values(u,education,district,institution,private.checked_labels(langs),private.checked_labels(subjects_list),private.checked_labels(skills_list),backup,opt_in,visible)
 on conflict(user_id) do update set education_level=education,district_code=district,institution_name=institution,
 languages=excluded.languages,subjects=excluded.subjects,skills=excluded.skills,backup_willing=backup,
 aggregate_opt_in=opt_in,discoverable=visible,updated_at=now(),
 verification_status=case when (s.education_level,s.institution_name) is distinct from (education,institution)
 then 'NOT_SUBMITTED' else s.verification_status end;
 perform private.mark_stale(u);
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'PROFILE_SAVED','scribe',u);
 return public.get_my_scribe_profile();
end $$;

create function public.submit_verification() returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
v uuid; state text;
begin
 perform private.throttle('submit_verification',5);
 select verification_status into strict state from private.scribe_profiles where user_id=u for update;
 if state='PENDING' then return (select id from private.verifications where scribe_user_id=u and status='PENDING'); end if;
 if state='VERIFIED' then raise exception 'Already verified' using errcode='PT409'; end if;
 insert into private.verifications(scribe_user_id,verification_type,status) values(u,'IN_PERSON','PENDING') returning id into v;
 update private.scribe_profiles set verification_status='PENDING',updated_at=now() where user_id=u;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'SUBMITTED','verification',v);
 return v;
end $$;

create function public.get_my_verification_status() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('get_my_verification_status',30);
 return (select jsonb_build_object('status',verification_status,'updated_at',updated_at)
 from private.scribe_profiles where user_id=u);
end $$;

create function public.get_verification_queue() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('ADMIN');
begin
 perform private.throttle('get_verification_queue',30);
 return coalesce((select jsonb_agg(q) from (select v.id review_id,p.display_name,s.education_level,s.institution_name,s.district_code,v.submitted_at
 from private.verifications v join private.scribe_profiles s on s.user_id=v.scribe_user_id
 join public.profiles p on p.id=s.user_id where v.status='PENDING' and p.account_status='ACTIVE'
 order by v.submitted_at,v.id limit 100) q),'[]');
end $$;

create function private.sync_review_timestamp() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at:=now();
 return new;
end $$;
create trigger verification_time before update of verification_status on private.scribe_profiles
 for each row execute function private.sync_review_timestamp();
revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.get_my_scribe_profile() from public,anon,authenticated;
grant execute on function public.get_my_scribe_profile() to authenticated;
revoke all on function public.get_my_contact() from public,anon,authenticated;
grant execute on function public.get_my_contact() to authenticated;
revoke all on function public.upsert_scribe_profile(text,text,text,text[],text[],text[],boolean,boolean,boolean) from public,anon,authenticated;
grant execute on function public.upsert_scribe_profile(text,text,text,text[],text[],text[],boolean,boolean,boolean) to authenticated;
revoke all on function public.submit_verification() from public,anon,authenticated;
grant execute on function public.submit_verification() to authenticated;
revoke all on function public.get_my_verification_status() from public,anon,authenticated;
grant execute on function public.get_my_verification_status() to authenticated;
revoke all on function public.get_verification_queue() from public,anon,authenticated;
grant execute on function public.get_verification_queue() to authenticated;
