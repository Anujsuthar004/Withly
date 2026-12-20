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
set local role authenticated;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
select set_config('test.plan',public.create_request('social','Session for QA','A clear plan in a busy public place.',
  'Public park',now()+interval '1 hour',5,array['coffee'],true,true,now()+interval '6 hours')::text,true);
do $$ begin
  perform public.submit_join_request(current_setting('test.plan')::uuid,'Self');
  raise exception 'Self-join allowed';
exception when raise_exception then if sqlerrm <> 'You cannot join your own request.' then raise; end if; end $$;
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000002';
select set_config('test.reply',public.submit_join_request(current_setting('test.plan')::uuid,'Reply')::text,true);
set local request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
select public.review_join_request(current_setting('test.reply')::uuid,'declined');
do $$ begin
  perform public.review_join_request(current_setting('test.reply')::uuid,'accepted');
  raise exception 'Stale decision allowed';
exception when raise_exception then if sqlerrm <> 'This session or reply is no longer available.' then raise; end if; end $$;
reset role;
do $$ begin
  assert exists(select from public.notifications where kind='join_request_declined' and ref_id=current_setting('test.plan')::uuid);
  update public.requests set expires_at=now()-interval '1 minute' where id=current_setting('test.plan')::uuid;
  assert public.expire_stale_requests()=1;
  assert (select status='cancelled' from public.requests where id=current_setting('test.plan')::uuid);
  assert public.get_public_request_detail(current_setting('test.plan')::uuid) is null;
end $$;
rollback;
