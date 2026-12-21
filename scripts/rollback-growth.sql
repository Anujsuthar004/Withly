-- Approval required. Export preferences and day-seven flags first. Redeploy prior app before removal.
begin;
drop function public.record_day_seven(uuid);
drop table public.day_seven_returns;
drop trigger check_pending_match on public.requests;
drop function public.check_match_transition();
drop trigger reject_repeat_reply on public.join_requests;
drop function public.prevent_repeat_reply();
drop function public.interest_summary();
drop function public.save_interest(text,text,text,text);
drop table public.session_interest;
commit;
