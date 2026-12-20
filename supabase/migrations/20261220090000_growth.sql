-- One active preference per verified account. No direct client writes.
create table public.session_interest (
  member uuid primary key references auth.users(id) on delete cascade,
  locality text not null check (length(locality) between 2 and 60 and locality !~ '[[:cntrl:]@/]' and locality !~ '[0-9]{4}'),
  activity text not null check (activity in ('Work','Study','Coffee')),
  days text not null check (days in ('Weekdays','Weekends','Any day')),
  slot text not null check (slot in ('Morning','Afternoon','Evening','Any time')),
  created_at timestamptz not null default now()
);
alter table public.session_interest enable row level security;
revoke all on public.session_interest from public, anon, authenticated;
grant select,delete on public.session_interest to authenticated;
create policy own_interest on public.session_interest for all to authenticated using (member=auth.uid());
create trigger limit_interest before insert on public.session_interest
  for each row execute function public.limit_member_writes('10','600');

create function public.save_interest(area text, kind text, preferred_days text, preferred_slot text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select from auth.users where id=auth.uid() and email_confirmed_at is not null)
  then raise exception 'Confirm email before saving.'; end if;
  insert into public.session_interest(member,locality,activity,days,slot)
    values(auth.uid(),trim(area),kind,preferred_days,preferred_slot)
    on conflict(member) do update set locality=excluded.locality,activity=excluded.activity,
      days=excluded.days,slot=excluded.slot;
end $$;

create function public.interest_summary()
returns table(area text, kind text, preferred_days text, preferred_slot text, members bigint)
language sql stable security definer set search_path = '' as $$
  select lower(locality),activity,days,slot,count(*) from public.session_interest
  where public.is_admin(auth.uid()) group by 1,2,3,4 order by 5 desc,1
$$;
revoke all on function public.save_interest(text,text,text,text), public.interest_summary() from public,anon;
grant execute on function public.save_interest(text,text,text,text), public.interest_summary() to authenticated;

-- A concurrent retry must not reset an existing reply to pending.
create function public.prevent_repeat_reply() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists(select from public.join_requests where request_id=new.request_id and joiner_id=new.joiner_id)
  then raise exception 'You already replied to this session.'; end if;
  return new;
end $$;
revoke execute on function public.prevent_repeat_reply() from public,anon,authenticated;
create trigger reject_repeat_reply before insert on public.join_requests
  for each row execute function public.prevent_repeat_reply();

-- Review may race expiry or a previous decision. Never turn a stale reply into a match.
create function public.check_match_transition() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.expires_at <= now() or not exists (
    select from public.join_requests where request_id=old.id
      and joiner_id=new.matched_user_id and status='pending'
  ) then raise exception 'This session or reply is no longer available.'; end if;
  return new;
end $$;
revoke execute on function public.check_match_transition() from public,anon,authenticated;
create trigger check_pending_match before update of status on public.requests
  for each row when (old.status='open' and new.status='matched')
  execute function public.check_match_transition();
