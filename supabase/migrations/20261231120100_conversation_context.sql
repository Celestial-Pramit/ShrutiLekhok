-- 020. Extend public.get_my_conversations with safe exam, slot, and latest message context.
-- Preserves membership enforcement and pre-confirmation privacy:
--   counterpart_name is exposed ONLY when confirmation_status='CONFIRMED'.
--   Never exposes phone numbers, emails, custom exam names, or precise exam locations.
--
-- Rollback:
--   Restore the 20261230191200_messages.sql definition of public.get_my_conversations().

create or replace function public.get_my_conversations() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=private.actor();
begin
 perform private.throttle('get_my_conversations',30);
 return coalesce((select jsonb_agg(jsonb_build_object(
  'thread', c.id,
  'nomination', c.association_id,
  'blocked', exists(select from private.thread_blocks where thread_id=c.id),
  'blocked_by_me', exists(select from private.thread_blocks where thread_id=c.id and blocker=u),
  'created_at', c.created_at,
  'slot', a.slot,
  'candidate_level', p.candidate_level,
  'district_code', p.district_code,
  'confirmation_status', a.confirmation_status,
  'association_status', a.association_status,
  'invitation_status', case when i.status='INVITED' and i.expires_at<=now() then 'EXPIRED' else i.status end,
  'counterpart_name', case
   when a.confirmation_status='CONFIRMED' then (
    select pr.display_name
    from private.conversation_participants other_cp
    join public.profiles pr on pr.id=other_cp.user_id
    where other_cp.conversation_id=c.id and other_cp.user_id<>u
    limit 1
   )
   else null
  end,
  'last_message_at', lm.created_at,
  'last_message_preview', case
   when lm.body is not null then left(lm.body,120)
   else null
  end,
  'message_count', coalesce(mc.total,0)
 ) order by coalesce(lm.created_at, c.created_at) desc)
 from private.conversations c
 join private.conversation_participants cp on cp.conversation_id=c.id and cp.user_id=u
 join private.exam_plan_scribes a on a.id=c.association_id
 join private.exam_plans p on p.id=a.exam_plan_id
 left join private.invitations i on i.association_id=a.id
 left join lateral (
  select m.created_at, m.body
  from private.messages m
  where m.conversation_id=c.id
  order by m.created_at desc, m.id desc
  limit 1
 ) lm on true
 left join lateral (
  select count(*)::integer as total
  from private.messages m
  where m.conversation_id=c.id
 ) mc on true),'[]');
end $$;

revoke all on function public.get_my_conversations() from public,anon,authenticated;
grant execute on function public.get_my_conversations() to authenticated;
