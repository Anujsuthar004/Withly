-- Run privately as database owner. Review the internal account list first.
-- Materialize no IDs or contact information outside this statement.
with members as (
 select u.id,u.created_at,u.email_confirmed_at as confirmed,
 case when u.raw_user_meta_data->'acquisition'->>'utm_source' in
 ('instagram','reddit','whatsapp','youtube','facebook','discord','college','partner','linkedin','google')
 then u.raw_user_meta_data->'acquisition'->>'utm_source' else 'unknown' end as source
 from auth.users u join public.profiles p on p.id=u.id
 where p.role <> 'admin' and u.email not like '%@example.test'
 and u.id <> all(array[]::uuid[]) -- insert known internal UUIDs locally
), plans as (
 select r.* from public.requests r join members h on h.id=r.created_by
 where r.matched_user_id is null or exists(select from members m where m.id=r.matched_user_id)
), replies as (
 select j.* from public.join_requests j join plans r on r.id=j.request_id join members m on m.id=j.joiner_id
), finished as (
 select r.*,row_number() over(partition by least(created_by,matched_user_id),
 greatest(created_by,matched_user_id) order by completed_at,id) as occurrence
 from plans r where status='completed' and poster_outcome='completed' and peer_outcome='completed'
), cohort as (
 select m.*, d.member is not null as returned,
 exists(select from finished f where m.id in (f.created_by,f.matched_user_id)) as attended
 from members m left join public.day_seven_returns d on d.member=m.id
), metrics as (
 select 'signup_completed' as event,count(*) as n from members
 union all select 'email_confirmed',count(confirmed) from members
 union all select 'onboarding_completed',count(*) from members where confirmed is not null
 union all select 'session_created',count(*) from plans
 union all select 'join_requested',count(*) from replies
 union all select 'join_accepted',count(*) from replies where status='accepted'
 union all select 'first_message_sent',count(distinct msg.request_id) from public.request_messages msg join plans r on r.id=msg.request_id where msg.sender_type='user'
 union all select 'session_completed',count(*) from finished
 union all select 'repeat_session_completed',count(*) from finished where occurrence>1
 union all select 'interest_registered',count(*) from public.session_interest i join members m on i.member=m.id
 union all select 'confirmed_attended',count(*) from cohort where confirmed is not null and attended
 union all select 'day7_eligible',count(*) from cohort where confirmed <= now()-interval '192 hours'
 union all select 'day7_return',count(*) from cohort where confirmed <= now()-interval '192 hours' and returned
 union all select 'confirmed/'||source,count(*) from cohort where confirmed is not null group by source
 union all select 'attended/'||source,count(*) from cohort where confirmed is not null and attended group by source
 union all select message,count(*) from public.app_event_logs where category='growth.ui' group by message
)
select * from metrics order by event;

-- Coarse area bins only. Extend the local list without returning raw labels.
with areas(area) as (values ('thane'),('kharghar'),('andheri'),('bandra'),('dombivli'),('panvel'),('mira road'),('borivali'),('kalyan'),('vasai'),('virar'),('vashi'),('powai'),('kandivali')),
counts as (
 select lower(trim(area_label)) as area,1 as supply,0 as demand from public.requests
 where status='open' and (expires_at is null or expires_at>now())
 union all select lower(trim(locality)),0,1 from public.session_interest
)
select coalesce(areas.area,'other MMR / unmapped') as district,sum(supply),sum(demand)
from counts left join areas using(area) group by 1;
