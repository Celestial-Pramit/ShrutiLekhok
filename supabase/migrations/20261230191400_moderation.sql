-- 015. Only report a peer message. Admin sees reason and user-supplied note, never chat.
create unique index report_once on private.reports(reporter_user_id,message_id);
create index review_reports on private.reports(status,created_at);

create function public.report_message(message uuid,reason text,details text default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
target uuid; rid uuid;
begin
 perform private.throttle('report_message',8);
 if reason is null or reason not in ('SPAM','HARASSMENT','CONTACT_SHARING','SAFETY','OTHER') then raise exception 'Invalid reason' using errcode='22023'; end if;
 select m.sender_user_id into strict target from private.messages m join private.conversation_participants cp on cp.conversation_id=m.conversation_id
 where m.id=message and cp.user_id=u and m.sender_user_id<>u;
 insert into private.reports(reporter_user_id,target_user_id,message_id,reason_code,note)
 values(u,target,message,reason,case when details is not null then private.safe_text(details,500) end)
 on conflict(reporter_user_id,message_id) do nothing returning id into rid;
 if rid is null then return (select id from private.reports where reporter_user_id=u and message_id=message); end if;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,'REPORTED','report',rid);
 return rid;
end $$;

create function public.get_my_reports() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('get_my_reports',30);
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'status',status,'reason_code',reason_code,'created_at',created_at)
 order by created_at desc) from private.reports where reporter_user_id=u),'[]');
end $$;

create function public.get_reports(page_offset integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('ADMIN');
begin
 perform private.throttle('get_reports',30);
 return coalesce((select jsonb_agg(q) from (select id,reason_code,note,status,created_at,reviewed_at
 from private.reports order by created_at desc,id limit 50 offset greatest(page_offset,0)) q),'[]');
end $$;

create function public.review_report(report uuid,outcome text,restrict_account boolean default false) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('ADMIN');
r private.reports;
begin
 perform private.throttle('review_report',12);
 select * into strict r from private.reports where id=report for update;
 if outcome is null or outcome not in ('REVIEWING','RESOLVED','DISMISSED') or r.status not in ('OPEN','REVIEWING')
 or (restrict_account and outcome<>'RESOLVED') then raise exception 'Invalid transition' using errcode='PT409'; end if;
 if restrict_account then
 update public.profiles set account_status='RESTRICTED' where id=r.target_user_id and role<>'ADMIN' and id<>u and account_status='ACTIVE';
 if not found then raise exception 'Unavailable' using errcode='42501'; end if;
 end if;
 update private.reports set status=outcome,reviewed_at=now(),reviewed_by=u where id=report;
end $$;

create function public.get_audit_log(page_offset integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor('ADMIN');
begin
 perform private.throttle('get_audit_log',30);
 return coalesce((select jsonb_agg(q) from (select id,actor,action,entity,entity_id,occurred_at from private.audit_events
 order by id desc limit 50 offset greatest(page_offset,0)) q),'[]');
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.report_message(uuid,text,text) from public,anon,authenticated;
grant execute on function public.report_message(uuid,text,text) to authenticated;
revoke all on function public.get_my_reports() from public,anon,authenticated;
grant execute on function public.get_my_reports() to authenticated;
revoke all on function public.get_reports(integer) from public,anon,authenticated;
grant execute on function public.get_reports(integer) to authenticated;
revoke all on function public.review_report(uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.review_report(uuid,text,boolean) to authenticated;
revoke all on function public.get_audit_log(integer) from public,anon,authenticated;
grant execute on function public.get_audit_log(integer) to authenticated;
