create extension if not exists btree_gist with schema extensions;
set search_path=pg_catalog,extensions,public;

create table private.districts(code text primary key,name_bn text not null,name_en text not null,boundary_version text);
create table private.policy_versions(
 id uuid primary key default gen_random_uuid(), title text not null, issue_date date not null,
 source_url text not null check(source_url like 'https://%'), applicability text not null,
 reviewed_at timestamptz, active boolean not null default false, check(not active or reviewed_at is not null)
);
create unique index active_policy on private.policy_versions(applicability) where active;
create table private.policy_sections(
 policy_version_id uuid references private.policy_versions, section_ref text, locale text check(locale in ('bn','en')),
 reviewed_text text not null, keywords text[] not null default '{}', primary key(policy_version_id,section_ref,locale)
);
create table private.education_levels(code text primary key,rank_no smallint unique,
 check((code='TEACHER')=(rank_no is null)));
insert into private.education_levels values ('CLASS_5',5),('CLASS_6',6),('CLASS_7',7),('CLASS_8',8),
 ('CLASS_9',9),('CLASS_10',10),('HSC',12),('HONOURS_1ST_YEAR',13),('HONOURS_2ND_YEAR',14),
 ('HONOURS_3RD_YEAR',15),('BACHELORS_HONOURS',16),('MASTERS_AND_ABOVE',17),('TEACHER',null);
create table private.ceilings(
 policy_version_id uuid references private.policy_versions, candidate_level text,
 maximum text references private.education_levels, primary key(policy_version_id,candidate_level)
);
with v as (
 insert into private.policy_versions(title,issue_date,source_url,applicability)
 values('Public and Class Examination Scribe Service Policy 2025','2025-12-10',
 'https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf','BD') returning id
)
insert into private.ceilings select v.id,c.* from v cross join (values
 ('PRIMARY',null),('CLASS_6','CLASS_5'),('CLASS_7','CLASS_6'),('CLASS_8','CLASS_7'),
 ('CLASS_9','CLASS_8'),('SSC','CLASS_8'),('HSC','CLASS_10'),('HONOURS_1ST_YEAR','HSC'),
 ('HONOURS_2ND_YEAR','HONOURS_1ST_YEAR'),('HONOURS_3RD_YEAR','HONOURS_2ND_YEAR'),
 ('HONOURS_4TH_YEAR','HONOURS_3RD_YEAR'),('MASTERS_AND_ABOVE','BACHELORS_HONOURS')) c;

create table private.scribe_profiles(
 user_id uuid primary key references public.profiles, education_level text not null references private.education_levels,
 district_code text not null references private.districts, institution_name text, languages text[] not null default '{}',
 subjects text[] not null default '{}', skills text[] not null default '{}', backup_willing boolean not null default false,
 aggregate_opt_in boolean not null default false, discoverable boolean not null default false,
 verification_status text not null default 'NOT_SUBMITTED' check(verification_status in ('NOT_SUBMITTED','PENDING','VERIFIED','REJECTED','NEEDS_MORE_INFO')),
 updated_at timestamptz not null default now()
);
create table private.verifications(
 id uuid primary key default gen_random_uuid(),scribe_user_id uuid not null references private.scribe_profiles,
 verification_type text not null, status text not null check(status in ('PENDING','VERIFIED','REJECTED','NEEDS_MORE_INFO')),
 submitted_at timestamptz not null default now(),reviewed_by uuid references public.profiles,reviewed_at timestamptz,
 review_note text, check((status='PENDING' and reviewed_by is null and reviewed_at is null) or
 (status<>'PENDING' and reviewed_by is not null and reviewed_at is not null))
);
create unique index pending_review on private.verifications(scribe_user_id) where status='PENDING';
create table private.availability_windows(
 id uuid primary key default gen_random_uuid(),scribe_user_id uuid not null references private.scribe_profiles,
 district_code text not null references private.districts, during tstzrange not null,
 check(not isempty(during) and lower_inc(during) and not upper_inc(during) and not upper_inf(during))
);
create index available_by_district on private.availability_windows(district_code,scribe_user_id);
create table private.exam_plans(
 id uuid primary key default gen_random_uuid(),student_user_id uuid not null references public.profiles,
 candidate_level text not null,policy_version_id uuid not null,exam_type text not null,exam_name text not null,
 exam_authority text not null,exam_board text,district_code text not null references private.districts,
 centre_name text,exam_location text,accommodation_requests text[],reported_accommodation_outcome text,
 aggregate_opt_in boolean not null default false,archived_at timestamptz,created_at timestamptz not null default now(),
 submission_date date,submission_office text,submission_method text,submission_reference text,
 milestone_outcome text check(milestone_outcome in ('MET','MISSED','NOT_APPLICABLE')),
 schedule_complete boolean not null default false,
 foreign key(policy_version_id,candidate_level) references private.ceilings
);
create index student_plans on private.exam_plans(student_user_id);
create table private.exam_sessions(
 id uuid primary key default gen_random_uuid(),exam_plan_id uuid not null references private.exam_plans,
 start_at timestamptz not null,end_at timestamptz not null,planned_extra_minutes integer not null default 0,
 check(end_at>start_at and planned_extra_minutes>=0),unique(exam_plan_id,id)
);
create index session_start on private.exam_sessions(start_at);
create table private.exam_plan_scribes(
 id uuid primary key default gen_random_uuid(),exam_plan_id uuid not null references private.exam_plans,
 scribe_user_id uuid not null references private.scribe_profiles,slot text not null check(slot in ('PRIMARY','BACKUP')),
 association_status text not null default 'CURRENT' check(association_status in ('CURRENT','REPLACED','REMOVED')),
 confirmation_status text not null default 'NOT_CONFIRMED' check(confirmation_status in ('NOT_CONFIRMED','CONFIRMED','CANCELLED')),
 availability_status text not null default 'UNKNOWN' check(availability_status in ('UNKNOWN','AVAILABLE','RECHECK_REQUIRED','UNAVAILABLE')),
 authority_status text not null default 'UNKNOWN' check(authority_status in ('UNKNOWN','PENDING','APPROVED','REJECTED')),
 authority_reported_at timestamptz,confirmed_at timestamptz,ended_at timestamptz,end_reason text,
 created_at timestamptz not null default now(),unique(exam_plan_id,id,scribe_user_id),unique(exam_plan_id,id),
 check((association_status='CURRENT')=(ended_at is null)),
 check(confirmation_status<>'CONFIRMED' or (confirmed_at is not null and association_status='CURRENT'))
);
create unique index current_slot on private.exam_plan_scribes(exam_plan_id,slot) where association_status='CURRENT';
create unique index current_person on private.exam_plan_scribes(exam_plan_id,scribe_user_id) where association_status='CURRENT';
create index scribe_inbox on private.exam_plan_scribes(scribe_user_id,association_status);
create table private.invitations(
 id uuid primary key default gen_random_uuid(),association_id uuid unique not null references private.exam_plan_scribes,
 status text not null default 'INVITED' check(status in ('INVITED','ACCEPTED','DECLINED','WITHDRAWN','EXPIRED')),
 sent_at timestamptz not null default now(),responded_at timestamptz,expires_at timestamptz,
 check(expires_at>sent_at)
);
create table private.commitment_slots(
 exam_plan_id uuid not null,association_id uuid not null,scribe_user_id uuid not null,exam_session_id uuid not null,
 during tstzrange not null,active boolean not null default true,primary key(association_id,exam_session_id),
 foreign key(exam_plan_id,association_id,scribe_user_id) references private.exam_plan_scribes(exam_plan_id,id,scribe_user_id),
 foreign key(exam_plan_id,exam_session_id) references private.exam_sessions(exam_plan_id,id),
 check(not isempty(during) and lower_inc(during) and not upper_inc(during) and not upper_inf(during)),
 exclude using gist(scribe_user_id with =,during with &&) where(active)
);
reset search_path;
do $$
declare t record;
begin
 for t in select tablename from pg_tables where schemaname='private' loop
 execute format('alter table private.%I enable row level security',t.tablename);
 end loop;
end $$;
revoke all on all tables in schema private from public,anon,authenticated;
