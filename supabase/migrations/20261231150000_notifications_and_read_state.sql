-- 022. Database-backed in-app notifications and per-participant message read state.
-- Reuses existing private.notifications and private.messages.read_at (no duplicate tables).
--
-- Security & Privacy:
--   - All functions are SECURITY DEFINER with search_path=''.
--   - Strictly scoped to private.actor() ownership.
--   - No phone numbers, emails, or raw sensitive message bodies stored in notifications.
--   - Deduplicated via nullable unique dedupe_key.
--   - Blocked threads suppress new message notifications.
--
-- Rollback:
--   drop trigger if exists trg_notify_invitation on private.invitations;
--   drop trigger if exists trg_notify_nomination on private.exam_plan_scribes;
--   drop trigger if exists trg_notify_message on private.messages;
--   drop trigger if exists trg_notify_verification on private.verifications;
--   drop trigger if exists trg_notify_schedule on private.exam_sessions;
--   drop function if exists private.emit_notification(uuid,text,uuid,text,text,text,text);
--   drop function if exists private.on_invitation_notify();
--   drop function if exists private.on_nomination_notify();
--   drop function if exists private.on_message_notify();
--   drop function if exists private.on_verification_notify();
--   drop function if exists private.on_schedule_notify();
--   drop function if exists public.get_notifications(integer,integer);
--   drop function if exists public.get_unread_counts();
--   drop function if exists public.mark_notification_read(uuid);
--   drop function if exists public.mark_all_notifications_read();
--   drop function if exists public.mark_thread_read(uuid);

alter table private.notifications
  add column if not exists title text not null default '',
  add column if not exists body text not null default '',
  add column if not exists href text,
  add column if not exists dedupe_key text;

create unique index if not exists notifications_dedupe_key_uidx
  on private.notifications (dedupe_key)
  where dedupe_key is not null;

create index if not exists notifications_unread_idx
  on private.notifications (recipient_user_id, created_at desc)
  where read_at is null;

create index if not exists messages_unread_idx
  on private.messages (conversation_id, sender_user_id)
  where read_at is null;

create or replace function private.emit_notification(
  p_recipient uuid,
  p_kind text,
  p_entity_id uuid,
  p_title text,
  p_body text,
  p_href text,
  p_dedupe_key text default null
) returns void
language plpgsql set search_path='' as $$
begin
  if p_recipient is null then return; end if;
  insert into private.notifications (
    recipient_user_id, kind, entity_id, title, body, href, dedupe_key
  ) values (
    p_recipient, p_kind, p_entity_id,
    left(coalesce(p_title, ''), 120),
    left(coalesce(p_body, ''), 240),
    case when p_href like '/%' then left(p_href, 200) else null end,
    p_dedupe_key
  )
  on conflict (dedupe_key) where dedupe_key is not null do nothing;
end $$;

create or replace function private.on_invitation_notify() returns trigger
language plpgsql set search_path='' as $$
declare
  v_student uuid;
  v_scribe uuid;
  v_plan uuid;
  v_level text;
  v_district text;
begin
  select p.student_user_id, a.scribe_user_id, a.exam_plan_id, p.candidate_level, p.district_code
    into v_student, v_scribe, v_plan, v_level, v_district
  from private.exam_plan_scribes a
  join private.exam_plans p on p.id = a.exam_plan_id
  where a.id = new.association_id;

  if tg_op = 'INSERT' then
    perform private.emit_notification(
      v_scribe,
      'INVITATION_RECEIVED',
      new.association_id,
      'New examination invitation',
      coalesce(v_level, 'Exam') || ' · ' || coalesce(v_district, ''),
      '/scribe',
      'inv_sent:' || new.id::text
    );
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'ACCEPTED' then
      perform private.emit_notification(
        v_student,
        'INVITATION_ACCEPTED',
        v_plan,
        'Your invitation was accepted',
        'Review and confirm the nomination',
        '/student/plans/' || v_plan::text,
        'inv_acc:' || new.id::text
      );
    elsif new.status = 'DECLINED' then
      perform private.emit_notification(
        v_student,
        'INVITATION_DECLINED',
        v_plan,
        'Your invitation was declined',
        'Open your exam plan to invite another eligible scribe',
        '/student/plans/' || v_plan::text || '/matches',
        'inv_dec:' || new.id::text
      );
    end if;
  end if;
  return new;
end $$;

create or replace function private.on_nomination_notify() returns trigger
language plpgsql set search_path='' as $$
declare
  v_student uuid;
  v_plan uuid;
begin
  select p.student_user_id, p.id
    into v_student, v_plan
  from private.exam_plans p
  where p.id = new.exam_plan_id;

  if tg_op = 'UPDATE' and new.confirmation_status is distinct from old.confirmation_status then
    if new.confirmation_status = 'CONFIRMED' then
      perform private.emit_notification(
        new.scribe_user_id,
        'NOMINATION_CONFIRMED',
        new.id,
        'Your examination commitment is confirmed',
        'Coordinate privately with the student',
        '/scribe',
        'nom_conf:' || new.id::text
      );
    elsif new.confirmation_status = 'CANCELLED' then
      perform private.emit_notification(
        new.scribe_user_id,
        'NOMINATION_CANCELLED',
        new.id,
        'Coordination cancelled',
        'An examination nomination was cancelled',
        '/scribe',
        'nom_canc_s:' || new.id::text
      );
      perform private.emit_notification(
        v_student,
        'NOMINATION_CANCELLED',
        v_plan,
        'Coordination cancelled',
        'Review your exam plan nominations',
        '/student/plans/' || v_plan::text,
        'nom_canc_st:' || new.id::text
      );
    end if;
  end if;
  return new;
end $$;

create or replace function private.on_message_notify() returns trigger
language plpgsql set search_path='' as $$
declare
  v_recipient uuid;
  v_blocked boolean;
begin
  select coalesce(bool_or(b.id is not null), false)
    into v_blocked
  from private.conversation_blocks b
  where b.conversation_id = new.conversation_id and b.active;

  if v_blocked then return new; end if;

  select cp.user_id into v_recipient
  from private.conversation_participants cp
  where cp.conversation_id = new.conversation_id
    and cp.user_id <> new.sender_user_id
  limit 1;

  if v_recipient is not null then
    perform private.emit_notification(
      v_recipient,
      'MESSAGE_RECEIVED',
      new.conversation_id,
      'New private message',
      'Open your coordination conversation',
      '/messages/' || new.conversation_id::text,
      'msg:' || new.id::text
    );
  end if;
  return new;
end $$;

create or replace function private.on_verification_notify() returns trigger
language plpgsql set search_path='' as $$
begin
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'VERIFIED' then
      perform private.emit_notification(
        new.scribe_user_id,
        'VERIFICATION_VERIFIED',
        new.id,
        'Your volunteer profile is verified',
        'Manage your availability to receive invitations',
        '/scribe/availability',
        'ver_ok:' || new.id::text || ':' || new.status
      );
    elsif new.status in ('REJECTED', 'NEEDS_MORE_INFO') then
      perform private.emit_notification(
        new.scribe_user_id,
        'VERIFICATION_NEEDS_ATTENTION',
        new.id,
        'Your verification needs attention',
        'Review your scribe profile and submit updates',
        '/scribe/profile',
        'ver_att:' || new.id::text || ':' || new.status
      );
    end if;
  end if;
  return new;
end $$;

create or replace function private.on_schedule_notify() returns trigger
language plpgsql set search_path='' as $$
declare
  v_plan uuid;
  v_rec record;
begin
  if tg_op = 'DELETE' then v_plan := old.exam_plan_id; else v_plan := new.exam_plan_id; end if;
  for v_rec in
    select a.id, a.scribe_user_id
    from private.exam_plan_scribes a
    where a.exam_plan_id = v_plan
      and a.association_status = 'CURRENT'
      and a.confirmation_status in ('PENDING', 'CONFIRMED')
  loop
    perform private.emit_notification(
      v_rec.scribe_user_id,
      'SCHEDULE_CHANGED',
      v_rec.id,
      'Examination schedule updated',
      'Availability review required for an active nomination',
      '/scribe',
      'sched:' || v_rec.id::text || ':' || to_char(now(), 'YYYYMMDDHH24MI')
    );
  end loop;
  return null;
end $$;

drop trigger if exists trg_notify_invitation on private.invitations;
create trigger trg_notify_invitation
  after insert or update of status on private.invitations
  for each row execute function private.on_invitation_notify();

drop trigger if exists trg_notify_nomination on private.exam_plan_scribes;
create trigger trg_notify_nomination
  after update of confirmation_status on private.exam_plan_scribes
  for each row execute function private.on_nomination_notify();

drop trigger if exists trg_notify_message on private.messages;
create trigger trg_notify_message
  after insert on private.messages
  for each row execute function private.on_message_notify();

drop trigger if exists trg_notify_verification on private.verifications;
create trigger trg_notify_verification
  after update of status on private.verifications
  for each row execute function private.on_verification_notify();

drop trigger if exists trg_notify_schedule on private.exam_sessions;
create trigger trg_notify_schedule
  after insert or update or delete on private.exam_sessions
  for each row execute function private.on_schedule_notify();

-- Public authenticated RPCs
create or replace function public.get_notifications(
  page_limit integer default 25,
  page_offset integer default 0
) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  u uuid := private.actor();
  lim integer := least(50, greatest(1, coalesce(page_limit, 25)));
  off integer := greatest(0, coalesce(page_offset, 0));
begin
  perform private.throttle('get_notifications', 60);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', n.id,
      'kind', n.kind,
      'entity_id', n.entity_id,
      'title', n.title,
      'body', n.body,
      'href', n.href,
      'created_at', n.created_at,
      'read_at', n.read_at
    ) order by n.created_at desc, n.id desc)
    from (
      select id, kind, entity_id, title, body, href, created_at, read_at
      from private.notifications
      where recipient_user_id = u
      order by created_at desc, id desc
      limit lim offset off
    ) n
  ), '[]'::jsonb);
end $$;

create or replace function public.get_unread_counts() returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  u uuid := private.actor();
  v_notif integer;
  v_msgs integer;
  v_threads jsonb;
begin
  perform private.throttle('get_unread_counts', 90);

  select count(*)::integer into v_notif
  from private.notifications
  where recipient_user_id = u and read_at is null;

  select count(*)::integer into v_msgs
  from private.messages m
  join private.conversation_participants cp on cp.conversation_id = m.conversation_id
  where cp.user_id = u
    and m.sender_user_id <> u
    and m.read_at is null;

  select coalesce(jsonb_object_agg(t.conversation_id::text, t.cnt), '{}'::jsonb)
    into v_threads
  from (
    select m.conversation_id, count(*)::integer as cnt
    from private.messages m
    join private.conversation_participants cp on cp.conversation_id = m.conversation_id
    where cp.user_id = u
      and m.sender_user_id <> u
      and m.read_at is null
    group by m.conversation_id
  ) t;

  return jsonb_build_object(
    'notifications', coalesce(v_notif, 0),
    'messages', coalesce(v_msgs, 0),
    'by_thread', coalesce(v_threads, '{}'::jsonb)
  );
end $$;

create or replace function public.mark_notification_read(notification_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid := private.actor();
begin
  perform private.throttle('mark_notification_read', 60);
  update private.notifications
  set read_at = coalesce(read_at, now())
  where id = notification_id and recipient_user_id = u;
end $$;

create or replace function public.mark_all_notifications_read() returns void
language plpgsql security definer set search_path='' as $$
declare u uuid := private.actor();
begin
  perform private.throttle('mark_all_notifications_read', 30);
  update private.notifications
  set read_at = now()
  where recipient_user_id = u and read_at is null;
end $$;

create or replace function public.mark_thread_read(thread_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare u uuid := private.actor();
begin
  perform private.throttle('mark_thread_read', 60);
  if not exists (
    select 1 from private.conversation_participants cp
    where cp.conversation_id = thread_id and cp.user_id = u
  ) then
    raise exception 'Unavailable' using errcode = '42501';
  end if;

  update private.messages
  set read_at = now()
  where conversation_id = thread_id
    and sender_user_id <> u
    and read_at is null;

  update private.notifications
  set read_at = now()
  where recipient_user_id = u
    and kind = 'MESSAGE_RECEIVED'
    and entity_id = thread_id
    and read_at is null;
end $$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.get_notifications(integer, integer) from public, anon, authenticated;
grant execute on function public.get_notifications(integer, integer) to authenticated;
revoke all on function public.get_unread_counts() from public, anon, authenticated;
grant execute on function public.get_unread_counts() to authenticated;
revoke all on function public.mark_notification_read(uuid) from public, anon, authenticated;
grant execute on function public.mark_notification_read(uuid) to authenticated;
revoke all on function public.mark_all_notifications_read() from public, anon, authenticated;
grant execute on function public.mark_all_notifications_read() to authenticated;
revoke all on function public.mark_thread_read(uuid) from public, anon, authenticated;
grant execute on function public.mark_thread_read(uuid) to authenticated;
