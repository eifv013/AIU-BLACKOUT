-- 013: rebalance new research durations. Existing jobs are unchanged.
begin;
create or replace function public.aiu_research_live_preview_action(
 action text default 'status', research_id text default null,
 target_slot integer default null, boost_rate integer default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid := auth.uid();
 s public.aiu_research_live%rowtype;
 c public.aiu_research_catalog%rowtype;
 t bigint := floor(extract(epoch from now())*1000)::bigint;
 today date := (now() at time zone 'Asia/Seoul')::date;
 j jsonb; active jsonb := '[]'; remaining bigint; last_tick bigint;
 rate integer; until_ms bigint; cost integer; lv integer; idx integer;
 duration_ms bigint; pos integer; slot_no integer; required_sector integer; required_count integer; core_cost integer;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if action is null or action not in ('status','start','credit','boost','unlock') then raise exception 'Unknown action'; end if;
 select * into strict s from public.aiu_research_live where user_id=u for update;
 if not exists(select 1 from public.player_saves p where p.user_id=u and p.save_version=s.source_version) then raise exception 'Staged save is stale'; end if;
 t:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 today:=(clock_timestamp() at time zone 'Asia/Seoul')::date;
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
   duration_ms:=ceil((case c.id when 'damage' then 1800 when 'coolBoost' then 10800 when 'rangeBoost' then 5400 when 'health' then 900 when 'speed' then 1200 when 'armor' then 10800 when 'xpBoost' then 14400 when 'creditsBoost' then 7200 when 'magnet' then 1800 when 'recovery' then 7200 when 'coreBoost' then 10800 when 'enemyBoost' then 900 when 'eliteBoost' then 3600 when 'bossDamage' then 3600 when 'eliteDamage' then 2700 when 'startingXp' then 1800 when 'labSpeed' then 14400 else 1800 end)*power(1.55::numeric,lv)*power(.95::numeric,coalesce((s.levels->>'labSpeed')::integer,0)))::bigint*1000;
   s.jobs:=s.jobs||jsonb_build_array(jsonb_build_object('id',research_id,'slot',slot_no,'level',lv+1,'total',duration_ms,'remaining',duration_ms,'updated',t,'rate',1,'until',0));
 elsif action='unlock' then
   if s.slots>=5 or target_slot is distinct from s.slots then raise exception 'Slot unavailable'; end if;
   required_sector:=(array[0,1,2,4])[s.slots];
   required_count:=(array[0,15,35,60])[s.slots];
   cost:=(array[1000,3000,6000,10000])[s.slots];
   core_cost:=(array[0,5,15,30])[s.slots];
   if not (required_sector=any(s.cleared_sectors))
      or (select coalesce(sum((s.levels->>rc.id)::integer),0) from public.aiu_research_catalog rc)<required_count
      or s.credits<cost or s.cores<core_cost then raise exception 'Slot requirements unmet'; end if;
   s.credits:=s.credits-cost; s.cores:=s.cores-core_cost; s.slots:=s.slots+1;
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
 update public.aiu_research_live set credits=s.credits,cores=s.cores,prisms=s.prisms,levels=s.levels,jobs=s.jobs,day=s.day,credit_uses=s.credit_uses,boost_hours=s.boost_hours,slots=s.slots where user_id=u;
 return to_jsonb(s)-'user_id';
end;
$$;

revoke all on function public.aiu_research_live_preview_action(text,text,integer,integer) from public,anon,authenticated;

commit;
select true as research_duration_v2_installed;
