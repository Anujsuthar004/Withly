-- Retain a single return flag, not a browsing history.
create table public.day_seven_returns (
  member uuid primary key references auth.users(id) on delete cascade
);
alter table public.day_seven_returns enable row level security;
revoke all on public.day_seven_returns from public, anon, authenticated;
create function public.record_day_seven(account uuid) returns void
language sql security definer set search_path = '' as $$
 insert into public.day_seven_returns(member)
 select id from auth.users where id=account and email_confirmed_at is not null
 and now() >= email_confirmed_at + interval '168 hours'
 and now() < email_confirmed_at + interval '192 hours'
 on conflict do nothing
$$;
revoke all on function public.record_day_seven(uuid) from public,anon,authenticated;
grant execute on function public.record_day_seven(uuid) to service_role;
