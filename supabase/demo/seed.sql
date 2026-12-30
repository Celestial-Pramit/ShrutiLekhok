-- Dedicated hackathon database only. Requires the five documented demo Auth accounts.
-- One transactional fixture. No deletion or credential writes. Skip completed seed on rerun.
do $seed$
declare
 student uuid; other_student uuid; writer uuid; spare uuid; reviewer uuid; sid uuid; pid uuid;
 v uuid; a uuid; thread uuid; snapshot uuid; exam timestamptz; idx integer;
begin
 perform pg_advisory_xact_lock(620161);
 select id into strict student from auth.users where email='sl-student@example.com';
 select id into strict other_student from auth.users where email='sl-student2@example.com';
 select id into strict writer from auth.users where email='sl-scribe@example.com';
 select id into strict spare from auth.users where email='sl-backup@example.com';
 select id into strict reviewer from auth.users where email='sl-admin@example.com';
 if exists(select from private.audit_events where action='DEMO_FIXTURE_V1') then return; end if;
 if (select count(*) from public.profiles where account_status='ACTIVE' and
 ((role='STUDENT' and id in(student,other_student)) or (role='SCRIBE' and id in(writer,spare)) or
 (role='ADMIN' and id=reviewer)))<>5 or exists(select from private.heatmap_snapshots where status='PUBLISHED')
 then raise exception 'Unexpected fixture state'; end if;
 select id into strict v from private.policy_versions where applicability='BD' and active;
 exam:=(((now() at time zone 'Asia/Dhaka')::date+10)+time '10:00') at time zone 'Asia/Dhaka';
 insert into private.private_contacts(user_id,normalized_phone,consent) values
 (student,'+8801700000001',true),(other_student,'+8801700000002',true),
 (writer,'+8801700000003',true),(spare,'+8801700000004',true);
 foreach sid in array array[writer,spare] loop
 insert into private.scribe_profiles(user_id,education_level,district_code,languages,subjects,skills,backup_willing,discoverable,verification_status)
 values(sid,'CLASS_8','DHAKA',array['Bangla','English'],array['Mathematics'],array['Legible handwriting'],true,true,'VERIFIED');
 insert into private.verifications(scribe_user_id,verification_type,status,reviewed_by,reviewed_at)
 values(sid,'SYNTHETIC','VERIFIED',reviewer,now());
 insert into private.availability_windows(scribe_user_id,district_code,during) values(sid,'DHAKA',tstzrange(exam-interval '40 days',exam+interval '30 days'));
 end loop;
 -- Two distinct prior beneficiaries. The historical fixtures never reserve future time.
 for idx in 1..2 loop
 insert into private.exam_plans(student_user_id,policy_version_id,candidate_level,exam_type,exam_name,exam_authority,district_code,schedule_complete)
 values(case when idx=1 then student else other_student end,v,'SSC','PUBLIC','Synthetic past exam','Demo board','DHAKA',true) returning id into pid;
 insert into private.exam_sessions(exam_plan_id,start_at,end_at) values(pid,exam-make_interval(days=>20+idx),exam-make_interval(days=>20+idx)+interval '2 hours');
 insert into private.exam_plan_scribes(exam_plan_id,scribe_user_id,slot,confirmation_status,confirmed_at,availability_status,authority_status,authority_reported_at,association_status,ended_at)
 values(pid,writer,'PRIMARY','CONFIRMED',exam-interval '25 days','AVAILABLE','APPROVED',exam-interval '24 days','CURRENT',null) returning id into a;
 insert into private.authority_decision_events(association_id,old_status,new_status,reported_by,reported_at)
 values(a,'UNKNOWN','APPROVED',case when idx=1 then student else other_student end,exam-interval '24 days');
 insert into private.invitations(association_id,status,sent_at,responded_at) values(a,'ACCEPTED',exam-interval '26 days',exam-interval '25 days');
 insert into private.scribe_help_reports(exam_plan_id,association_id,reported_by)
 values(pid,a,case when idx=1 then student else other_student end);
 update private.exam_plans set archived_at=now() where id=pid;
 end loop;
 insert into private.exam_plans(student_user_id,policy_version_id,candidate_level,exam_type,exam_name,exam_authority,district_code,schedule_complete)
 values(student,v,'SSC','PUBLIC','Synthetic SSC coordination','Demo board','DHAKA',true) returning id into pid;
 insert into private.exam_sessions(exam_plan_id,start_at,end_at,planned_extra_minutes) values(pid,exam,exam+interval '2 hours',30);
 perform set_config('request.jwt.claim.sub',student::text,true);
 a:=public.invite_scribe(pid,writer,'PRIMARY');
 perform public.invite_scribe(pid,spare,'BACKUP');
 select id into strict thread from private.conversations where association_id=a;
 perform public.send_message(thread,'Can we meet before the exam to review the checklist?',gen_random_uuid());
 insert into private.exam_plans(student_user_id,policy_version_id,candidate_level,exam_type,exam_name,exam_authority,district_code,schedule_complete)
 values(other_student,v,'HSC','PUBLIC','Synthetic HSC discovery','Demo board','DHAKA',true) returning id into pid;
 insert into private.exam_sessions(exam_plan_id,start_at,end_at) values(pid,exam+interval '1 day',exam+interval '1 day 2 hours');
 -- Explicit illustrative bands, never computed from real users.
 insert into private.heatmap_snapshots(window_start,source_mode,status)
 values((now() at time zone 'Asia/Dhaka')::date,'SYNTHETIC','PRIVACY_CHECKED') returning id into snapshot;
 insert into private.heatmap_district_bands(snapshot_id,district_code,demand_band,supply_band,suppressed)
 select snapshot,d.code,x.demand,x.supply,x.demand is null from private.districts d left join
 (values ('DHAKA','20+','10-19'),('SYLHET','5-9','10-19'),('CHATTOGRAM','10-19','10-19'),
 ('KHULNA','10-19','5-9'),('RAJSHAHI','5-9','5-9')) x(code,demand,supply) on x.code=d.code;
 update private.heatmap_snapshots set status='PUBLISHED' where id=snapshot;
 insert into private.audit_events(action,entity,entity_id) values('DEMO_FIXTURE_V1','snapshot',snapshot);
end $seed$;
