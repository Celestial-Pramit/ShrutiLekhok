create table private.conversations(
 id uuid primary key default gen_random_uuid(),association_id uuid not null unique references private.exam_plan_scribes,
 created_at timestamptz not null default now()
);
-- Membership derives from the nomination so a third participant cannot be added.
create view private.conversation_participants with(security_invoker=true) as
 select c.id conversation_id,u.user_id from private.conversations c
 join private.exam_plan_scribes a on a.id=c.association_id join private.exam_plans p on p.id=a.exam_plan_id
 cross join lateral (values(p.student_user_id),(a.scribe_user_id)) u(user_id);
create table private.messages(
 id uuid primary key default gen_random_uuid(),conversation_id uuid not null references private.conversations,
 sender_user_id uuid not null references public.profiles,body text not null check(length(btrim(body)) between 1 and 2000),
 created_at timestamptz not null default now(),read_at timestamptz
);
create index thread_history on private.messages(conversation_id,created_at,id);
create table private.reports(
 id uuid primary key default gen_random_uuid(),reporter_user_id uuid not null references public.profiles,
 target_user_id uuid not null references public.profiles,message_id uuid references private.messages,
 reason_code text not null,note text,status text not null default 'OPEN' check(status in ('OPEN','REVIEWING','RESOLVED','DISMISSED')),
 created_at timestamptz not null default now(),reviewed_at timestamptz,reviewed_by uuid references public.profiles
);
create table private.notifications(
 id uuid primary key default gen_random_uuid(),recipient_user_id uuid not null references public.profiles,
 kind text not null,entity_id uuid,created_at timestamptz not null default now(),read_at timestamptz
);
create index notification_inbox on private.notifications(recipient_user_id,created_at desc);
create table private.timeline_phases(
 id uuid primary key default gen_random_uuid(),exam_plan_id uuid not null references private.exam_plans,
 phase_key text not null,definition_version integer not null default 1,
 status text not null default 'NOT_STARTED' check(status in ('NOT_STARTED','IN_PROGRESS','COMPLETED','NEEDS_REVIEW','BLOCKED')),
 completed_at timestamptz,completed_by uuid references public.profiles,note text,unique(exam_plan_id,phase_key)
);
create table private.timeline_checklist_items(
 id uuid primary key default gen_random_uuid(),phase_id uuid not null references private.timeline_phases,
 item_key text not null,label_snapshot text not null,is_required boolean not null default true,
 is_applicable boolean not null default true,needs_review boolean not null default false,
 completed_at timestamptz,unique(phase_id,item_key)
);
create table private.authority_decision_events(
 id uuid primary key default gen_random_uuid(),association_id uuid not null references private.exam_plan_scribes,
 old_status text not null,new_status text not null check(new_status in ('PENDING','APPROVED','REJECTED')),
 source text not null default 'STUDENT_REPORTED' check(source='STUDENT_REPORTED'),
 reported_by uuid not null references public.profiles,reported_at timestamptz not null default now(),note text,
 check(old_status not in ('APPROVED','REJECTED') or nullif(btrim(note),'') is not null)
);
create index decision_history on private.authority_decision_events(association_id,reported_at);
create table private.scribe_help_reports(
 id uuid primary key default gen_random_uuid(),exam_plan_id uuid not null,association_id uuid not null,
 reported_by uuid not null references public.profiles,reported_at timestamptz not null default now(),
 revoked_at timestamptz,check(revoked_at>=reported_at),
 foreign key(exam_plan_id,association_id) references private.exam_plan_scribes(exam_plan_id,id)
);
create unique index one_credit on private.scribe_help_reports(exam_plan_id) where revoked_at is null;
create table private.heatmap_snapshots(
 id uuid primary key default gen_random_uuid(),window_start date not null,window_end date generated always as (window_start+14) stored,
 calculated_at timestamptz not null default now(),source_mode text not null check(source_mode in ('SYNTHETIC','CONSENTED')),
 status text not null default 'DRAFT' check(status in ('DRAFT','PRIVACY_CHECKED','PUBLISHED','SUPERSEDED','REJECTED')),
 definition_version integer not null default 1
);
create unique index one_published on private.heatmap_snapshots(status) where status='PUBLISHED';
create table private.heatmap_district_bands(
 snapshot_id uuid references private.heatmap_snapshots,district_code text references private.districts,
 demand_band text check(demand_band in ('0','5-9','10-19','20+')),
 supply_band text check(supply_band in ('0','5-9','10-19','20+')),
 suppressed boolean not null,primary key(snapshot_id,district_code),
 check((suppressed and demand_band is null and supply_band is null) or
 (not suppressed and demand_band is not null and supply_band is not null))
);
-- Deny direct access to every internal table. Only explicitly granted RPCs expose data.
do $$
declare t record;
begin
 for t in select tablename from pg_tables where schemaname='private' loop
 execute format('alter table private.%I enable row level security',t.tablename);
 end loop;
end $$;
revoke all on all tables in schema private from public,anon,authenticated;
revoke all on all sequences in schema private from public,anon,authenticated;
