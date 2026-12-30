-- 013. Derive membership. Block future writes and contact disclosure in either direction.
create table private.thread_blocks(
 thread_id uuid references private.conversations, blocker uuid references public.profiles,
 created_at timestamptz not null default now(),primary key(thread_id,blocker)
);
alter table private.thread_blocks enable row level security;
revoke all on private.thread_blocks from public,anon,authenticated;
alter table private.messages add column request_id uuid;
create unique index message_retry on private.messages(conversation_id,sender_user_id,request_id);
create function private.member(tid uuid,uid uuid) returns void language plpgsql set search_path='' as $$
begin
 if not exists(select from private.conversation_participants where conversation_id=tid and user_id=uid)
 then raise exception 'Unavailable' using errcode='42501'; end if;
end $$;

create function private.safe_text(body text,cap integer) returns text language plpgsql immutable set search_path='' as $$
begin
 if body is null or length(btrim(body)) not between 1 and cap or body ~* '(@|https?:|www[.]|[[:alnum:]]+[.](com|org|net|me|io|bd|app|ly|link|co|gg)\M)'
 or length(regexp_replace(body,'[^0-9০-৯]','','g'))>=7
 then raise exception 'Remove contact details or links' using errcode='22023'; end if;
 return btrim(body);
end $$;

alter function public.reveal_contact(uuid) set schema private;
revoke all on function private.reveal_contact(uuid) from public,anon,authenticated;

create function public.reveal_contact(nomination uuid) returns text
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('reveal_contact',30);
 if exists(select from private.conversations c join private.thread_blocks b on b.thread_id=c.id where c.association_id=nomination)
 then raise exception 'Contact unavailable' using errcode='42501'; end if;
 return private.reveal_contact(nomination);
end $$;

create function public.get_my_conversations() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('get_my_conversations',30);
 return coalesce((select jsonb_agg(jsonb_build_object('thread',c.id,'nomination',c.association_id,
 'blocked',exists(select from private.thread_blocks where thread_id=c.id),
 'blocked_by_me',exists(select from private.thread_blocks where thread_id=c.id and blocker=u),
 'created_at',c.created_at) order by c.created_at desc)
 from private.conversations c join private.conversation_participants cp on cp.conversation_id=c.id where cp.user_id=u),'[]');
end $$;

create function public.get_messages(thread uuid,page_offset integer default 0) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('get_messages',90);
 perform private.member(thread,u);
 return coalesce((select jsonb_agg(q order by q.created_at desc,q.id desc) from
 (select id,sender_user_id=u as mine,body,created_at from private.messages where conversation_id=thread
 order by created_at desc,id desc limit 50 offset greatest(0,page_offset)) q),'[]');
end $$;

create function public.send_message(thread uuid,content text,request_key uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
mid uuid; allowed boolean; clean text;
begin
 perform private.throttle('send_message',30);
 perform private.member(thread,u);
 if request_key is null then raise exception 'Missing request key' using errcode='22023'; end if;
 perform from private.conversations where id=thread for update;
 select id into mid from private.messages where conversation_id=thread and sender_user_id=u and request_id=request_key;
 if found then return mid; end if;
 select a.confirmation_status='CONFIRMED' and
 (select count(*) from private.private_contacts where consent and user_id in(p.student_user_id,a.scribe_user_id))=2 into allowed
 from private.conversations c join private.exam_plan_scribes a on a.id=c.association_id
 join private.exam_plans p on p.id=a.exam_plan_id join private.invitations i on i.association_id=a.id
 join private.scribe_profiles s on s.user_id=a.scribe_user_id
 where c.id=thread and a.association_status='CURRENT' and p.archived_at is null and s.verification_status='VERIFIED'
 and (i.status='ACCEPTED' or (i.status='INVITED' and (i.expires_at is null or i.expires_at>clock_timestamp())))
 and not exists(select from public.profiles where id in(p.student_user_id,a.scribe_user_id) and account_status<>'ACTIVE')
 for share of a;
 if not found or exists(select from private.thread_blocks where thread_id=thread) then raise exception 'Unavailable' using errcode='42501'; end if;
 clean:=case when allowed then btrim(content) else private.safe_text(content,2000) end;
 insert into private.messages(conversation_id,sender_user_id,body,request_id) values(thread,u,clean,request_key) returning id into mid;
 return mid;
end $$;

create function public.set_thread_block(thread uuid,blocked boolean) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('set_thread_block',30);
 perform private.member(thread,u);
 perform from private.conversations where id=thread for update;
 if blocked then insert into private.thread_blocks(thread_id,blocker) values(thread,u) on conflict do nothing;
 elsif blocked=false then delete from private.thread_blocks where thread_id=thread and blocker=u;
 else raise exception 'Missing state' using errcode='22023'; end if;
 insert into private.audit_events(actor,action,entity,entity_id) values(u,case when blocked then 'BLOCK' else 'UNBLOCK' end,'thread',thread);
end $$;

revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.reveal_contact(uuid) from public,anon,authenticated;
grant execute on function public.reveal_contact(uuid) to authenticated;
revoke all on function public.get_my_conversations() from public,anon,authenticated;
grant execute on function public.get_my_conversations() to authenticated;
revoke all on function public.get_messages(uuid,integer) from public,anon,authenticated;
grant execute on function public.get_messages(uuid,integer) to authenticated;
revoke all on function public.send_message(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.send_message(uuid,text,uuid) to authenticated;
revoke all on function public.set_thread_block(uuid,boolean) from public,anon,authenticated;
grant execute on function public.set_thread_block(uuid,boolean) to authenticated;
