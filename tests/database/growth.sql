begin;
insert into auth.users(id,email,email_confirmed_at) values
 ('10000000-0000-4000-8000-000000000001','atest@example.test',now()),
 ('10000000-0000-4000-8000-000000000002','btest@example.test',now()),
 ('10000000-0000-4000-8000-000000000003','ctest@example.test',null);
update public.profiles set role='admin' where id='10000000-0000-4000-8000-000000000002';
set local role authenticated;
set local request.jwt.claims = '{"role":"authenticated"}';
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000003';
do $$ begin
  perform public.save_interest('Uran','Work','Weekends','Morning');
  raise exception 'Unconfirmed user saved preferences';
exception when raise_exception then if sqlerrm <> 'Confirm email before saving.' then raise; end if; end $$;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
select public.save_interest('Uran','Work','Weekends','Morning');
select public.save_interest('Karjat','Study','Any day','Evening');
do $$ begin
  assert (select count(*)=1 and min(locality)='Karjat' from public.session_interest);
  assert not exists(select from public.interest_summary());
end $$;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000002';
do $$ begin
  assert not exists(select from public.session_interest);
  assert exists(select from public.interest_summary() where area='karjat' and members=1);
end $$;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
delete from public.session_interest;
do $$ begin assert not exists(select from public.session_interest); end $$;
reset role;
update auth.users set email_confirmed_at=now()-interval '170 hours' where id='10000000-0000-4000-8000-000000000001';
set local role service_role;
select public.record_day_seven('10000000-0000-4000-8000-000000000001');
select public.record_day_seven('10000000-0000-4000-8000-000000000001');
select public.record_day_seven('10000000-0000-4000-8000-000000000002');
reset role;
do $$ begin assert (select count(*)=1 from public.day_seven_returns); end $$;
rollback;
