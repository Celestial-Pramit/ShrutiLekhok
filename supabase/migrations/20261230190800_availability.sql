-- 009. Serialize edits with confirmation. NOWAIT avoids lock inversion with association locks.
create function private.edit_window(sid uuid,win uuid,district text,starts timestamptz,ends timestamptz,op text)
returns uuid language plpgsql set search_path='' as $$
declare key_id uuid;
begin
 perform from private.scribe_profiles where user_id=sid for update nowait;
 if not found then raise exception 'Profile required'; end if;
 if op='REMOVE' then
 delete from private.availability_windows where id=win and scribe_user_id=sid returning id into strict key_id;
 else
 if starts is null or ends is null or not isfinite(starts) or not isfinite(ends) or starts>=ends then
 raise exception 'Invalid interval' using errcode='22023'; end if;
 if op='ADD' then
 select id into key_id from private.availability_windows where scribe_user_id=sid and district_code=district and during=tstzrange(starts,ends);
 if found then return key_id; end if;
 insert into private.availability_windows(scribe_user_id,district_code,during)
 values(sid,district,tstzrange(starts,ends)) returning id into key_id;
 else
 update private.availability_windows set district_code=district,during=tstzrange(starts,ends)
 where id=win and scribe_user_id=sid returning id into strict key_id;
 end if;
 end if;
 perform private.mark_stale(sid);
 insert into private.audit_events(actor,action,entity,entity_id) values(sid,op,'availability',key_id);
 return key_id;
end $$;

create function public.get_my_availability() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('get_my_availability',30);
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'district_code',district_code,
 'start_at',lower(during),'end_at',upper(during)) order by lower(during)) from private.availability_windows where scribe_user_id=u),'[]');
end $$;

create function public.add_availability(district text,starts timestamptz,ends timestamptz) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('add_availability',30);
 return private.edit_window(u,null,district,starts,ends,'ADD');
end $$;

create function public.update_availability(window_id uuid,district text,starts timestamptz,ends timestamptz) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('update_availability',30);
 return private.edit_window(u,window_id,district,starts,ends,'UPDATE');
end $$;

create function public.remove_availability(window_id uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('SCRIBE');
begin
 perform private.throttle('remove_availability',30);
 return private.edit_window(u,window_id,null,null,null,'REMOVE');
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.get_my_availability() from public,anon,authenticated;
grant execute on function public.get_my_availability() to authenticated;
revoke all on function public.add_availability(text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.add_availability(text,timestamptz,timestamptz) to authenticated;
revoke all on function public.update_availability(uuid,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.update_availability(uuid,text,timestamptz,timestamptz) to authenticated;
revoke all on function public.remove_availability(uuid) from public,anon,authenticated;
grant execute on function public.remove_availability(uuid) to authenticated;
