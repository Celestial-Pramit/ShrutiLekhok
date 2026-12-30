-- Run as owner on the five-account fixture. All writes live in a subtransaction.
do $audit$
declare
 st uuid; other_id uuid; sc uuid; bk uuid; pid uuid; a uuid; b uuid; tid uuid;
 fresh uuid; past uuid; old_a uuid; snap uuid; n int;
begin
 select id into strict st from auth.users where email='sl-student@example.com';
 select id into strict other_id from auth.users where email='sl-student2@example.com';
 select id into strict sc from auth.users where email='sl-scribe@example.com';
 select id into strict bk from auth.users where email='sl-backup@example.com';
 select id into strict pid from private.exam_plans where student_user_id=st and exam_name='Synthetic SSC coordination';
 select id into strict a from private.exam_plan_scribes where exam_plan_id=pid and association_status='CURRENT' and scribe_user_id=sc;
 select id into strict b from private.exam_plan_scribes where exam_plan_id=pid and association_status='CURRENT' and scribe_user_id=bk;
 select id into strict tid from private.conversations where association_id=a;
 select p.id,x.id into strict past,old_a from private.exam_plans p join private.exam_plan_scribes x on p.id=x.exam_plan_id
 where p.student_user_id=st and p.archived_at is not null and x.scribe_user_id=sc and x.authority_status='APPROVED';
 if exists(select from pg_proc where pronamespace='public'::regnamespace and prosecdef
 and ((proname<>'district_bands' and has_function_privilege('anon',oid,'execute')) or proconfig is null))
 or exists(select from pg_class where relnamespace in ('public'::regnamespace,'private'::regnamespace)
 and relkind='r' and not relrowsecurity) then raise exception 'Unexpected catalog access'; end if;
 begin
 set local role anon;
 if (select count(*) from public.district_bands())<>64 or exists(select from public.district_bands()
 where suppressed and coalesce(demand_band,supply_band,gap_band) is not null) then raise exception 'Published bands'; end if;
 reset role;
 update private.scribe_profiles set aggregate_opt_in=true where user_id=sc;
 snap:=private.build_snapshot('CONSENTED');
 if not exists(select from private.heatmap_district_bands where snapshot_id=snap and district_code='DHAKA'
 and suppressed and demand_band is null and supply_band is null) then raise exception 'Small cohort'; end if;
 update private.scribe_profiles set verification_status='NOT_SUBMITTED' where user_id=sc;
 if private.eligible(pid,sc,'PRIMARY',a) then raise exception 'Unverified'; end if;
 update private.scribe_profiles set verification_status='VERIFIED' where user_id=sc;
 set local role anon;
 begin perform * from public.profiles; raise exception 'Anonymous read'; exception when insufficient_privilege then null; end;
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',other_id::text,true);
 if (select count(*) from public.profiles)<>1 or exists(select from public.plan_progress(pid))
 or public.get_invitation_details(a) is not null then raise exception 'Student scope'; end if;
 begin update public.profiles set role='ADMIN' where id=other_id; raise exception 'Role'; exception when insufficient_privilege then null; end;
 begin perform * from private.audit_events; raise exception 'Audit'; exception when insufficient_privilege then null; end;
 begin perform public.review_scribe(a,'VERIFIED'); raise exception 'Admin'; exception when insufficient_privilege then null; end;
 begin perform public.get_my_next_steps(pid); raise exception 'Assistant'; exception when insufficient_privilege then null; end;
 begin perform public.get_audit_log(); raise exception 'Audit RPC'; exception when insufficient_privilege then null; end;
 if public.search_policy('SSC','en') is distinct from '[]'::jsonb then raise exception 'Review gate'; end if;
 begin perform public.get_messages(tid); raise exception 'Thread'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub',bk::text,true);
 if public.get_invitation_details(a) is not null or exists(select from public.profiles where id=sc) then raise exception 'Scribe scope'; end if;
 begin perform public.nomination_action(a,'ACCEPT'); raise exception 'Ownership';
 exception when raise_exception then if sqlerrm<>'Unavailable' then raise; end if; end;
 perform set_config('request.jwt.claim.sub',sc::text,true);
 perform public.nomination_action(a,'ACCEPT');
 perform set_config('request.jwt.claim.sub',st::text,true);
 perform public.nomination_action(a,'CONFIRM');
 perform public.set_contact('+8801700000001',false);
 begin perform public.reveal_contact(a); raise exception 'Withdrawal';
 exception when raise_exception then if sqlerrm<>'Contact unavailable' then raise; end if; end;
 for n in 1..5 loop perform public.set_contact('+8801700000001',true); end loop;
 begin perform public.set_contact('+8801700000001',true); raise exception 'Limit'; exception when sqlstate 'PT429' then null; end;
 if public.check_academic_limit('SSC','CLASS_8')->>'result' is distinct from 'WITHIN'
 or public.check_academic_limit('SSC','CLASS_9')->>'result' is distinct from 'EXCEEDS'
 or public.check_academic_limit('PRIMARY','CLASS_8')->>'result' is distinct from 'UNKNOWN'
 then raise exception 'Education'; end if;
 perform public.report_help(past,old_a);
 perform public.report_help(past,old_a);
 reset role;
 if (select count(*) from private.scribe_help_reports where exam_plan_id=past and revoked_at is null)<>1 then raise exception 'Credit'; end if;
 -- Another current nominee cannot occupy both slots. Failed replacement must restore the first booking.
 begin perform public.replace_scribe(a,bk); raise exception 'Duplicate slot';
 exception when unique_violation then null; end;
 if not exists(select from private.commitment_slots where active and association_id=a) then raise exception 'Lost booking'; end if;
 perform public.report_decision(a,'APPROVED');
 if exists(select from public.plan_progress(pid) where reported_ready) then raise exception 'Premature readiness'; end if;
 perform public.report_milestone(pid,'MISSED');
 if exists(select from private.ceilings c join private.policy_versions v on v.id=c.policy_version_id
 where v.active and c.maximum is not null and public.check_academic_limit(c.candidate_level,c.maximum)->>'result' is distinct from 'WITHIN')
 then raise exception 'Ceiling boundary'; end if;
 update private.exam_sessions set planned_extra_minutes=35 where exam_plan_id=pid and planned_extra_minutes=30;
 if not exists(select from private.exam_plan_scribes where id=a and availability_status='RECHECK_REQUIRED')
 or (select milestone_date from public.plan_progress(pid)) is distinct from
 (select (min(start_at) at time zone 'Asia/Dhaka')::date-7 from private.exam_sessions where exam_plan_id=pid) then raise exception 'Schedule'; end if;
 perform set_config('request.jwt.claim.sub',st::text,true);
 if exists(select from private.exam_plans where id=pid and milestone_outcome is not null) or
 not exists(select from private.exam_plan_scribes where id=a and authority_status='APPROVED') then raise exception 'Changed decision or stale milestone'; end if;
 begin perform public.nomination_action(a,'CONFIRM'); raise exception 'Skipped reconfirmation';
 exception when raise_exception then if sqlerrm<>'Action unavailable' then raise; end if; end;
 perform set_config('request.jwt.claim.sub',sc::text,true);
 perform public.nomination_action(a,'RECHECK');
 perform set_config('request.jwt.claim.sub',st::text,true);
 perform public.nomination_action(a,'CONFIRM');
 if exists(select from private.session_ranges r where r.exam_plan_id=pid and not exists
 (select from private.commitment_slots k where k.association_id=a and k.active and k.during=r.during)) then raise exception 'Stale slots'; end if;
 update private.invitations set sent_at=now()-interval '2 days',expires_at=now()-interval '1 day' where association_id=b;
 if public.expire_invitations(pid)<>1 then raise exception 'Expiry'; end if;
 fresh:=public.replace_scribe(a,bk);
 if public.replace_scribe(a,bk) is distinct from fresh or not exists(select from private.exam_plan_scribes where id=fresh and authority_status='UNKNOWN')
 or exists(select from private.commitment_slots where association_id=a and active) then raise exception 'Replacement'; end if;
 perform public.nomination_action(fresh,'CANCEL');
 if exists(select from private.exam_plan_scribes where exam_plan_id=pid and association_status='CURRENT') then raise exception 'Cancel'; end if;
 raise exception 'rollback' using errcode='Z0001';
 exception when sqlstate 'Z0001' then null;
 end;
end $audit$;
