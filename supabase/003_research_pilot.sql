-- AIU BLACKOUT: isolated research server pilot, non-destructive.
-- No live game permissions are changed by this migration.
begin;
create table if not exists public.aiu_research_catalog (
 id text primary key, max_level integer not null, base_cost integer not null,
 step_cost integer not null, currency text not null check(currency in ('CR','CORE'))
);
insert into public.aiu_research_catalog values
('damage',10,30,20,'CR'),('coolBoost',10,100,65,'CR'),('rangeBoost',10,120,70,'CR'),
('health',10,30,20,'CR'),('speed',10,30,20,'CR'),('armor',10,110,70,'CR'),
('xpBoost',10,120,80,'CR'),('creditsBoost',10,150,100,'CR'),
('magnet',5,2,1,'CORE'),('recovery',5,2,1,'CORE'),('coreBoost',5,3,2,'CORE'),
('enemyBoost',5,150,100,'CR'),('eliteBoost',5,200,120,'CR'),
('bossDamage',10,180,100,'CR'),('eliteDamage',10,150,90,'CR'),
('startingXp',5,200,150,'CR'),('labSpeed',5,250,180,'CR')
on conflict(id) do nothing;
create table if not exists public.aiu_research_pilot (
 user_id uuid primary key references auth.users(id) on delete cascade,
 credits bigint not null default 1000 check(credits>=0),
 cores bigint not null default 10 check(cores>=0),
 prisms bigint not null default 100 check(prisms>=0),
 slots integer not null default 1 check(slots between 1 and 5),
 levels jsonb not null default '{}',
 jobs jsonb not null default '[]',
 day date not null default (now() at time zone 'Asia/Seoul')::date,
 credit_uses integer not null default 0 check(credit_uses between 0 and 3),
 boost_hours integer not null default 0 check(boost_hours between 0 and 6)
);
alter table public.aiu_research_catalog enable row level security;
alter table public.aiu_research_pilot enable row level security;
revoke all on public.aiu_research_catalog, public.aiu_research_pilot from public,anon,authenticated;
create or replace function public.aiu_research_pilot_action(
 action text default 'status', research_id text default null,
 target_slot integer default null, boost_rate integer default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid := auth.uid();
 s public.aiu_research_pilot%rowtype;
 c public.aiu_research_catalog%rowtype;
 t bigint := floor(extract(epoch from now())*1000)::bigint;
 today date := (now() at time zone 'Asia/Seoul')::date;
 j jsonb; active jsonb := '[]'; remaining bigint; last_tick bigint;
 rate integer; until_ms bigint; cost integer; lv integer; idx integer;
 duration_ms bigint; pos integer; slot_no integer;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if action is null or action not in ('status','start','credit','boost') then raise exception 'Unknown action'; end if;
 insert into public.aiu_research_pilot(user_id) values(u) on conflict do nothing;
 select * into strict s from public.aiu_research_pilot where user_id=u for update;
 if s.day<>today then s.day:=today; s.credit_uses:=0; s.boost_hours:=0; end if;
 for j in select value from jsonb_array_elements(s.jobs) loop
   last_tick:=(j->>'updated')::bigint;
   rate:=(j->>'rate')::integer;
   until_ms:=(j->>'until')::bigint;
   remaining:=greatest(0,(j->>'remaining')::bigint-greatest(0,t-last_tick)-greatest(0,least(t,until_ms)-last_tick)*(rate-1));
   if remaining=0 then
     s.levels:=jsonb_set(s.levels,array[j->>'id'],to_jsonb((j->>'level')::integer),true);
   else
     j:=j||jsonb_build_object('remaining',remaining,'updated',greatest(t,last_tick),'rate',case when until_ms>t then rate else 1 end,'until',case when until_ms>t then until_ms else 0 end);
     active:=active||jsonb_build_array(j);
   end if;
 end loop;
 s.jobs:=active;
 if action='start' then
   select * into c from public.aiu_research_catalog where id=research_id;
   if not found then raise exception 'Unknown research'; end if;
   lv:=coalesce((s.levels->>research_id)::integer,0);
   if lv>=c.max_level or jsonb_array_length(s.jobs)>=s.slots or exists(select 1 from jsonb_array_elements(s.jobs) x where x->>'id'=research_id) then raise exception 'Research unavailable'; end if;
   cost:=c.base_cost+lv*c.step_cost;
   if c.currency='CR' then
     if s.credits<cost then raise exception 'Insufficient credits'; end if;
     s.credits:=s.credits-cost;
   else
     if s.cores<cost then raise exception 'Insufficient cores'; end if;
     s.cores:=s.cores-cost;
   end if;
   select min(n) into slot_no from generate_series(0,s.slots-1) n where not exists(select 1 from jsonb_array_elements(s.jobs) x where (x->>'slot')::integer=n);
   duration_ms:=ceil((case when c.currency='CORE' then 1800 else 300 end)*power(1.55::numeric,lv)*power(.95::numeric,coalesce((s.levels->>'labSpeed')::integer,0)))::bigint*1000;
   s.jobs:=s.jobs||jsonb_build_array(jsonb_build_object('id',research_id,'slot',slot_no,'level',lv+1,'total',duration_ms,'remaining',duration_ms,'updated',t,'rate',1,'until',0));
 elsif action in ('credit','boost') then
   select ord::integer-1,value into pos,j from jsonb_array_elements(s.jobs) with ordinality a(value,ord) where (value->>'slot')::integer=target_slot;
   if not found then raise exception 'No active research'; end if;
   if action='credit' then
     if s.credit_uses>=3 then raise exception 'Daily limit'; end if;
     cost:= (array[100,200,400])[s.credit_uses+1];
     if s.credits<cost then raise exception 'Insufficient credits'; end if;
     s.credits:=s.credits-cost; s.credit_uses:=s.credit_uses+1;
     remaining:=greatest(0,(j->>'remaining')::bigint-600000);
     if remaining=0 then
       s.levels:=jsonb_set(s.levels,array[j->>'id'],to_jsonb((j->>'level')::integer),true);
       s.jobs:=s.jobs-pos;
     else
       s.jobs:=jsonb_set(s.jobs,array[pos::text],j||jsonb_build_object('remaining',remaining));
     end if;
   else
     cost:=case boost_rate when 2 then 10 when 3 then 25 when 5 then 60 else null end;
     rate:=(j->>'rate')::integer; until_ms:=(j->>'until')::bigint;
     if cost is null or s.boost_hours>=6 or s.prisms<cost or (rate<>1 and rate<>boost_rate) or greatest(0,until_ms-t)+3600000>43200000 then raise exception 'Boost unavailable'; end if;
     s.prisms:=s.prisms-cost; s.boost_hours:=s.boost_hours+1;
     s.jobs:=jsonb_set(s.jobs,array[pos::text],j||jsonb_build_object('rate',boost_rate,'until',greatest(t,until_ms)+3600000));
   end if;
 end if;
 update public.aiu_research_pilot set credits=s.credits,cores=s.cores,prisms=s.prisms,levels=s.levels,jobs=s.jobs,day=s.day,credit_uses=s.credit_uses,boost_hours=s.boost_hours where user_id=u;
 return to_jsonb(s)-'user_id';
end;
$$;
revoke all on function public.aiu_research_pilot_action(text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.aiu_research_pilot_action(text,text,integer,integer) to authenticated;
commit;
