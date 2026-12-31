-- Judge-Ready Synthetic Demonstration Fixture (Unapplied — review before running)
-- Scoped strictly to the 5 synthetic demo accounts:
--   sl-student@example.com  -> Ayesha Rahman (Main student journey)
--   sl-student2@example.com -> Tanvir Hasan  (Independent student & discovery)
--   sl-scribe@example.com   -> Nusrat Jahan  (Primary verified volunteer)
--   sl-backup@example.com   -> Rafi Ahmed    (Backup verified volunteer)
--   sl-admin@example.com    -> Demo Administrator
--
-- SAFETY:
--   - Refuses to run if any expected synthetic account is missing.
--   - Idempotent: guarded by private.audit_events action='JUDGE_STORY_V1'.
--   - Never modifies or deletes ordinary user accounts or real data.
--   - Relative future dates computed in Asia/Dhaka so schedules stay valid.
--   - Explicit synthetic phone numbers (+8801700000001..4) remain blocked from
--     opening real WhatsApp chats by isSyntheticDemoPhone().
--
-- DRY-RUN / INVENTORY QUERY (read-only):
--   select id, display_name, role from public.profiles
--   where id in (select id from auth.users where email like 'sl-%@example.com')
--   order by role, display_name;

begin;

do $story$
declare
  v_student uuid;
  v_student2 uuid;
  v_scribe uuid;
  v_backup uuid;
  v_admin uuid;
  v_policy uuid;
  v_plan_active uuid;
  v_plan_model uuid;
  v_plan_past uuid;
  v_plan_replace uuid;
  v_assoc_primary uuid;
  v_assoc_past uuid;
  v_assoc_rep uuid;
  v_thread uuid;
  v_thread_rep uuid;
  v_msg_report uuid;
  v_day1 timestamptz;
  v_day2 timestamptz;
  v_day3 timestamptz;
begin
  perform pg_advisory_xact_lock(720261);

  if exists (select 1 from private.audit_events where action = 'JUDGE_STORY_V1') then
    raise notice 'JUDGE_STORY_V1 already applied; skipping.';
    return;
  end if;

  select id into strict v_student from auth.users where email = 'sl-student@example.com';
  select id into strict v_student2 from auth.users where email = 'sl-student2@example.com';
  select id into strict v_scribe from auth.users where email = 'sl-scribe@example.com';
  select id into strict v_backup from auth.users where email = 'sl-backup@example.com';
  select id into strict v_admin from auth.users where email = 'sl-admin@example.com';

  -- Update fictional display names for judge clarity (synthetic accounts only)
  update public.profiles set display_name = 'Ayesha Rahman' where id = v_student;
  update public.profiles set display_name = 'Tanvir Hasan' where id = v_student2;
  update public.profiles set display_name = 'Nusrat Jahan' where id = v_scribe;
  update public.profiles set display_name = 'Rafi Ahmed' where id = v_backup;
  update public.profiles set display_name = 'Demo Administrator' where id = v_admin;

  select id into strict v_policy
  from private.policy_versions
  where applicability = 'BD' and active = true
  limit 1;

  -- Three upcoming separate dates in Asia/Dhaka (+12, +14, +16 days)
  v_day1 := (((now() at time zone 'Asia/Dhaka')::date + 12) + time '10:00') at time zone 'Asia/Dhaka';
  v_day2 := (((now() at time zone 'Asia/Dhaka')::date + 14) + time '10:00') at time zone 'Asia/Dhaka';
  v_day3 := (((now() at time zone 'Asia/Dhaka')::date + 16) + time '10:00') at time zone 'Asia/Dhaka';

  -- Ensure primary & backup scribes meet HSC ceiling (CLASS_10) with broad future availability
  update private.scribe_profiles
  set education_level = 'CLASS_10',
      district_code = 'DHAKA',
      languages = array['Bangla', 'English'],
      subjects = array['Bangla', 'English', 'ICT'],
      skills = array['Clear handwriting', 'Calm dictation pace'],
      backup_willing = true,
      discoverable = true,
      verification_status = 'VERIFIED'
  where user_id in (v_scribe, v_backup);

  insert into private.availability_windows (scribe_user_id, district_code, during)
  values
    (v_scribe, 'DHAKA', tstzrange(v_day1 - interval '5 days', v_day3 + interval '20 days')),
    (v_backup, 'DHAKA', tstzrange(v_day1 - interval '5 days', v_day3 + interval '20 days'));

  -- Scenario A: Active HSC coordination (Ayesha + Nusrat confirmed, Rafi backup pending)
  insert into private.exam_plans (
    student_user_id, policy_version_id, candidate_level, exam_type,
    exam_name, exam_authority, district_code, schedule_complete, aggregate_opt_in
  ) values (
    v_student, v_policy, 'HSC', 'PUBLIC',
    'HSC Final Examination 2027', 'Dhaka Education Board', 'DHAKA', true, true
  ) returning id into v_plan_active;

  insert into private.exam_sessions (exam_plan_id, start_at, end_at, planned_extra_minutes) values
    (v_plan_active, v_day1, v_day1 + interval '3 hours', 30),
    (v_plan_active, v_day2, v_day2 + interval '3 hours', 30),
    (v_plan_active, v_day3, v_day3 + interval '2 hours', 20);

  perform set_config('request.jwt.claim.sub', v_student::text, true);
  v_assoc_primary := public.invite_scribe(v_plan_active, v_scribe, 'PRIMARY');
  perform public.invite_scribe(v_plan_active, v_backup, 'BACKUP');

  -- Nusrat accepts; Ayesha confirms
  perform set_config('request.jwt.claim.sub', v_scribe::text, true);
  perform public.nomination_action(v_assoc_primary, 'ACCEPT');

  perform set_config('request.jwt.claim.sub', v_student::text, true);
  perform public.nomination_action(v_assoc_primary, 'CONFIRM');

  select id into strict v_thread from private.conversations where association_id = v_assoc_primary;

  -- Realistic EN + BN coordination conversation
  perform set_config('request.jwt.claim.sub', v_student::text, true);
  perform public.send_message(v_thread, 'Hello! I have an upcoming HSC examination in Dhaka. Are you available for the three sessions?', gen_random_uuid());

  perform set_config('request.jwt.claim.sub', v_scribe::text, true);
  perform public.send_message(v_thread, 'Hello! I have reviewed the schedule and additional time. I am available for all three sessions.', gen_random_uuid());

  perform set_config('request.jwt.claim.sub', v_student::text, true);
  perform public.send_message(v_thread, 'ধন্যবাদ। আমি এখন তফসিল ২ আবেদনপত্রের প্রস্তুতি সম্পন্ন করছি।', gen_random_uuid());

  -- Scenario B: Independent discovery plan (Tanvir) for judges to try matching & inviting
  insert into private.exam_plans (
    student_user_id, policy_version_id, candidate_level, exam_type,
    exam_name, exam_authority, district_code, schedule_complete, aggregate_opt_in
  ) values (
    v_student2, v_policy, 'HSC', 'MODEL',
    'HSC Model Examination', 'Dhaka Education Board', 'DHAKA', true, true
  ) returning id into v_plan_model;

  insert into private.exam_sessions (exam_plan_id, start_at, end_at, planned_extra_minutes)
  values (v_plan_model, v_day2 + interval '10 days', v_day2 + interval '10 days 3 hours', 30);

  -- Scenario C: Completed historical examination (Previous SSC Examination, archived)
  insert into private.exam_plans (
    student_user_id, policy_version_id, candidate_level, exam_type,
    exam_name, exam_authority, district_code, schedule_complete,
    submission_date, milestone_outcome, aggregate_opt_in
  ) values (
    v_student, v_policy, 'SSC', 'PUBLIC',
    'Previous SSC Examination', 'Dhaka Education Board', 'DHAKA', true,
    ((now() at time zone 'Asia/Dhaka')::date - 45), 'MET', false
  ) returning id into v_plan_past;

  insert into private.exam_sessions (exam_plan_id, start_at, end_at, planned_extra_minutes)
  values (v_plan_past, v_day1 - interval '40 days', v_day1 - interval '40 days' + interval '3 hours', 30);

  insert into private.exam_plan_scribes (
    exam_plan_id, scribe_user_id, slot, confirmation_status, confirmed_at,
    availability_status, authority_status, authority_reported_at, association_status
  ) values (
    v_plan_past, v_backup, 'PRIMARY', 'CONFIRMED', v_day1 - interval '45 days',
    'AVAILABLE', 'APPROVED', v_day1 - interval '44 days', 'CURRENT'
  ) returning id into v_assoc_past;

  insert into private.authority_decision_events (association_id, old_status, new_status, reported_by, reported_at)
  values (v_assoc_past, 'UNKNOWN', 'APPROVED', v_student, v_day1 - interval '44 days');

  insert into private.invitations (association_id, status, sent_at, responded_at)
  values (v_assoc_past, 'ACCEPTED', v_day1 - interval '46 days', v_day1 - interval '45 days');

  insert into private.scribe_help_reports (exam_plan_id, association_id, reported_by)
  values (v_plan_past, v_assoc_past, v_student);

  update private.exam_plans set archived_at = now() where id = v_plan_past;

  -- Scenario D: Disposable backup & replacement rehearsal plan + synthetic moderation report
  insert into private.exam_plans (
    student_user_id, policy_version_id, candidate_level, exam_type,
    exam_name, exam_authority, district_code, schedule_complete, aggregate_opt_in
  ) values (
    v_student2, v_policy, 'HSC', 'INTERNAL',
    'HSC Backup & Replacement Demo', 'Dhaka Education Board', 'DHAKA', true, false
  ) returning id into v_plan_replace;

  insert into private.exam_sessions (exam_plan_id, start_at, end_at, planned_extra_minutes)
  values (v_plan_replace, v_day3 + interval '15 days', v_day3 + interval '15 days 2 hours', 20);

  perform set_config('request.jwt.claim.sub', v_student2::text, true);
  v_assoc_rep := public.invite_scribe(v_plan_replace, v_scribe, 'PRIMARY');
  perform set_config('request.jwt.claim.sub', v_scribe::text, true);
  perform public.nomination_action(v_assoc_rep, 'ACCEPT');

  select id into strict v_thread_rep from private.conversations where association_id = v_assoc_rep;
  perform set_config('request.jwt.claim.sub', v_student2::text, true);
  v_msg_report := public.send_message(v_thread_rep, 'Synthetic rehearsal message for moderation queue check.', gen_random_uuid());

  insert into private.reports (reporter_user_id, target_user_id, message_id, reason_code, note, status)
  values (v_scribe, v_student2, v_msg_report, 'OTHER', 'Synthetic demo report for admin queue review.', 'OPEN');

  insert into private.audit_events (actor, action, entity, entity_id)
  values (v_admin, 'JUDGE_STORY_V1', 'plan', v_plan_active);
end $story$;

commit;
