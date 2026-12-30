create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
revoke create on schema public from public, anon, authenticated;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete restrict,
 display_name text not null check(length(btrim(display_name)) between 1 and 80),
 role text not null check(role in ('STUDENT','SCRIBE','ADMIN')),
 account_status text not null default 'ACTIVE' check(account_status in ('ACTIVE','RESTRICTED','INACTIVE')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public,anon,authenticated;
grant select,update(display_name) on public.profiles to authenticated;
create policy own_profile on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy edit_name on public.profiles for update to authenticated
 using(id=(select auth.uid()) and account_status='ACTIVE')
 with check(id=(select auth.uid()) and account_status='ACTIVE');

create table private.audit_events(
 id bigint generated always as identity primary key,
 actor uuid references public.profiles, action text not null, entity text not null,
 entity_id uuid, occurred_at timestamptz not null default clock_timestamp()
);
create index audit_by_actor on private.audit_events(actor,occurred_at desc);
create table private.private_contacts(
 user_id uuid primary key references public.profiles,
 normalized_phone text not null check(normalized_phone ~ '^[+]8801[3-9][0-9]{8}$'),
 consent boolean not null default false, updated_at timestamptz not null default now()
);
alter table private.audit_events enable row level security;
alter table private.private_contacts enable row level security;

create function private.provision() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,display_name,role)
 values(new.id,coalesce(nullif(left(btrim(new.raw_user_meta_data->>'display_name'),80),''),'Member'),
 case when new.raw_user_meta_data->>'role'='SCRIBE' then 'SCRIBE' else 'STUDENT' end);
 return new;
end $$;
create trigger provision_profile after insert on auth.users for each row execute function private.provision();

create function private.profile_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.updated_at:=now();
 if (new.role,new.account_status) is distinct from (old.role,old.account_status) then
 insert into private.audit_events(actor,action,entity,entity_id)
 values(auth.uid(),old.role||'/'||old.account_status||' -> '||new.role||'/'||new.account_status,'profiles',new.id);
 end if;
 return new;
end $$;
create trigger profile_change before update on public.profiles for each row execute function private.profile_change();

create function private.actor(required_role text default null) returns uuid language plpgsql set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if not exists(select from public.profiles where id=u and account_status='ACTIVE'
 and (required_role is null or role=required_role)) then raise exception 'Access denied' using errcode='42501'; end if;
 return u;
end $$;

create table private.request_limits(
 actor_id uuid references public.profiles, operation text, bucket timestamptz not null,
 hits integer not null,primary key(actor_id,operation)
);
alter table private.request_limits enable row level security;
create function private.throttle(op text,cap integer) returns void language plpgsql set search_path='' as $$
declare n integer;
begin
 insert into private.request_limits as r(actor_id,operation,bucket,hits)
 values(private.actor(),op,date_trunc('minute',clock_timestamp()),1)
 on conflict(actor_id,operation) do update set bucket=excluded.bucket,
 hits=case when r.bucket=excluded.bucket then r.hits+1 else 1 end returning hits into n;
 if n>cap then raise exception 'Rate limit exceeded' using errcode='PT429'; end if;
end $$;

create function public.set_contact(phone text,allow_reveal boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if allow_reveal then perform private.throttle('contact_write',5); end if;
 insert into private.private_contacts values(private.actor(),phone,allow_reveal,now())
 on conflict(user_id) do update set normalized_phone=excluded.normalized_phone,consent=excluded.consent,updated_at=now();
end
$$;
revoke all on function public.set_contact(text,boolean) from public,anon,authenticated;
grant execute on function public.set_contact(text,boolean) to authenticated;
revoke all on all functions in schema private from public,anon,authenticated;
revoke all on all tables in schema private from public,anon,authenticated;
