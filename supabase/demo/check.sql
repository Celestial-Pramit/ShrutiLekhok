-- Owner-run integration checks. The inner subtransaction always rolls back.
do $test$
declare
 st uuid; sc uuid; bk uuid; adm uuid; pid uuid; a uuid; b uuid; tid uuid;
 msg uuid; key_id uuid:=gen_random_uuid(); rid uuid; phase jsonb; item jsonb; before_count bigint;
begin
 select id into strict st from auth.users where email='sl-student@example.com';
 select id into strict sc from auth.users where email='sl-scribe@example.com';
 select id into strict bk from auth.users where email='sl-backup@example.com';
 select id into strict adm from auth.users where email='sl-admin@example.com';
 select id into strict pid from private.exam_plans where student_user_id=st and exam_name='Synthetic SSC coordination';
 select id into strict a from private.exam_plan_scribes where exam_plan_id=pid and scribe_user_id=sc and association_status='CURRENT';
 select id into strict b from private.exam_plan_scribes where exam_plan_id=pid and scribe_user_id=bk and association_status='CURRENT';
 select id into strict tid from private.conversations where association_id=a;
 select count(*) into before_count from private.messages where conversation_id=tid;
 begin
 perform set_config('request.jwt.claim.sub',st::text,true);
 begin
 perform public.send_message(tid,'01700000001',key_id);
 raise exception 'Phone allowed';
 exception when sqlstate '22023' then null; end;
 begin
 perform public.reveal_contact(a);
 raise exception 'Early reveal';
 exception when sqlstate 'P0001' then if sqlerrm<>'Contact unavailable' then raise; end if; end;
 msg:=public.send_message(tid,'Synthetic message',key_id);
 if public.send_message(tid,'Synthetic message',key_id)<>msg then raise exception 'Retry failed'; end if;
 perform set_config('request.jwt.claim.sub',sc::text,true);
 rid:=public.report_message(msg,'OTHER','Synthetic moderation case');
 perform public.nomination_action(a,'ACCEPT');
 perform set_config('request.jwt.claim.sub',bk::text,true);
 perform public.nomination_action(b,'ACCEPT');
 perform set_config('request.jwt.claim.sub',st::text,true);
 perform public.nomination_action(a,'CONFIRM');
 perform public.nomination_action(b,'CONFIRM');
 if public.reveal_contact(a) is null then raise exception 'No contact'; end if;
 perform public.set_thread_block(tid,true);
 begin
 perform public.reveal_contact(a);
 raise exception 'Blocked reveal';
 exception when insufficient_privilege then null; end;
 begin
 perform public.send_message(tid,'Blocked',gen_random_uuid());
 raise exception 'Blocked write';
 exception when insufficient_privilege then null; end;
 perform public.set_thread_block(tid,false);
 perform public.report_submission(pid,current_date,'Demo','In person','TEST');
 perform public.report_milestone(pid,'MISSED');
 perform public.report_accommodation(pid,'PENDING');
 perform public.report_decision(a,'REJECTED');
 perform public.report_decision(b,'APPROVED');
 if jsonb_array_length(public.get_decision_history(b))<>1 then raise exception 'Decision missing'; end if;
 for phase in select value from jsonb_array_elements(public.get_timeline(pid)) loop
  begin
   perform public.set_phase_complete(pid,(phase->>'id')::uuid,true);
   raise exception 'Incomplete phase accepted';
  exception when sqlstate 'PT409' then null; end;
  for item in select value from jsonb_array_elements(phase->'items') loop
   if (item->>'is_required')::boolean then perform public.set_checklist_item(pid,(item->>'id')::uuid,true); end if;
  end loop;
  perform public.set_phase_complete(pid,(phase->>'id')::uuid,true);
 end loop;
 if not exists(select from public.plan_progress(pid) where done=8 and required=8 and reported_ready) then raise exception 'Backup readiness failed'; end if;
 perform public.set_phase_complete(pid,(public.get_timeline(pid)->0->>'id')::uuid,false);
 if exists(select from public.plan_progress(pid) where reported_ready) then raise exception 'Reopened still ready'; end if;
 perform set_config('request.jwt.claim.sub',adm::text,true);
 perform public.review_report(rid,'REVIEWING');
 perform public.review_report(rid,'RESOLVED',true);
 if not exists(select from public.profiles where id=st and account_status='RESTRICTED') then raise exception 'Restriction failed'; end if;
 raise exception 'Intentional rollback' using errcode='Z9999';
 exception when sqlstate 'Z9999' then null;
 end;
 if exists(select from private.reports where id=rid)
 or exists(select from private.exam_plan_scribes where id in(a,b) and confirmation_status='CONFIRMED')
 or (select count(*) from private.messages where conversation_id=tid)<>before_count
 or not exists(select from public.profiles where id=st and account_status='ACTIVE')
 then raise exception 'Rollback failed'; end if;
end $test$;
