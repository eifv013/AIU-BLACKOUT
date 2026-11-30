-- 17: atomic server development actions on canonical save.
-- Legacy jobs are adopted unchanged on first action; historical legitimacy is not verified.
-- Wallet, mastery and ticket acquisition remain client-influenced until later migrations.
begin;
create or replace function public.aiu_development_action(p_version bigint,p_action text,p_kind text,p_agent text default '',p_id text default '',p_method text default '')
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; d jsonb; g jsonb; h jsonb; jobs jsonb; j jsonb; a jsonb; b jsonb; slot_count int; rank int; branch int; pos int; cost bigint:=0; mat bigint:=0; material text; dur bigint; need bigint; sector int; difficulty int; t bigint; finish bigint; rate int; until_ms bigint; elapsed bigint; day_key text; tickets jsonb; v bigint; balance bigint; levels jsonb; unlocked jsonb; cfg record;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_action is null or p_action not in ('start','claim','unlock','accelerate') or p_kind is null or p_kind not in ('hq','armory','trait') then raise exception 'Invalid action'; end if;
 select * into strict s from public.player_saves where user_id=u for update;
 if s.save_version is distinct from p_version then raise exception 'Save version conflict';end if;
 d:=s.save_data;g:=d->'progression';
 h:=coalesce(g->'development','{}');jobs:=coalesce(h->'jobs','[]');
 h:=h||jsonb_build_object('slots',coalesce(h->'slots','{}'),'tickets',coalesce(h->'tickets','{}'));
 slot_count:=greatest(1,least(3,coalesce((h->'slots'->>p_kind)::int,1)));
 material:=case p_kind when 'hq' then 'residualCore' when 'armory' then 'alloy' else 'tacticalData' end;
 t:=floor(extract(epoch from clock_timestamp())*1000)::bigint;
 day_key:=(clock_timestamp() at time zone 'Asia/Seoul')::date::text;
 if h->>'day' is distinct from day_key then h:=h||jsonb_build_object('day',day_key,'accelerations',0,'boostHours',0);end if;
 if p_action='unlock' then
  if slot_count>=3 or coalesce((g->>'sectorUnlocked')::int,0)<(case when slot_count=1 then 4 else 9 end) then raise exception 'Slot unavailable';end if;
  cost:=case when slot_count=1 then 10000 else 35000 end;mat:=case when slot_count=1 then 20 else 60 end;
  h:=jsonb_set(h,array['slots',p_kind],to_jsonb(slot_count+1));
 else
  if p_kind='hq' then
   if p_agent is distinct from '' then raise exception 'Invalid facility';end if;
   select * into cfg from (values ('command',1800,650,2,0),('training',1500,600,2,0),('armory',2200,800,3,1),('medical',1800,650,2,1),('archive',2200,750,3,2),('containment',3000,1000,4,2),('logistics',2000,700,3,3),('recycling',3500,1100,5,4)) q(id,base,step,mat,sector) where id=p_id;
   if not found then raise exception 'Unknown facility';end if;
   rank:=coalesce((g->'hqFacilities'->>p_id)::int,0);
   if rank not between 0 and 9 then raise exception 'Facility max';end if;
   if coalesce((g->>'sectorUnlocked')::int,0)<cfg.sector then raise exception 'Sector locked';end if;
   cost:=cfg.base+rank*cfg.step;mat:=cfg.mat+(rank/2)*2;dur:=(array[10,30,60,180,360,720,1440,2880,4320,7200])[rank+1]::bigint*60000;
  else
   if p_agent is null or not coalesce(g->'owned' ? p_agent,false) then raise exception 'Agent not owned';end if;
   if p_kind='armory' then
    if p_id is null or p_id not in ('0','1','2') then raise exception 'Invalid modification';end if;
    a:=coalesce(g->'armory'->p_agent,'{}');levels:=coalesce(a->'levels','{}');rank:=coalesce((levels->>p_id)::int,0);
    if rank not between 0 and 4 then raise exception 'Modification max';end if;
    need:=(array[2500,10000,26000,54000,100000])[rank+1];
    sector:=(array[0,2,4,9,14])[rank+1];difficulty:=(array[0,0,1,1,2])[rank+1];
    if coalesce((g->'mastery'->>p_agent)::bigint,0)<need or not exists(select 1 from jsonb_each(coalesce(g->'agentClears'->p_agent,'{}')) x where x.value='true'::jsonb and x.key ~ '^[0-9]+:[0-2]$' and split_part(x.key,':',1)::int>=sector and split_part(x.key,':',2)::int>=difficulty) then raise exception 'Modification requirements';end if;
    cost:=(array[2500,6000,14000,30000,60000])[rank+1];mat:=(array[3,8,18,35,70])[rank+1];dur:=(array[60,360,1440,4320,10080])[rank+1]::bigint*60000;
   else
    if p_id is null or p_id !~ '^[0-2]-[0-4]$' then raise exception 'Invalid trait';end if;
    branch:=split_part(p_id,'-',1)::int;rank:=split_part(p_id,'-',2)::int;
    a:=coalesce(g->'personnelTrees'->p_agent,'{}');unlocked:=coalesce(a->'unlocked','[]');
    if unlocked ? p_id or (rank>0 and not (unlocked ? (branch::text||'-'||(rank-1)::text))) then raise exception 'Trait unavailable';end if;
    need:=(array[800,2500,10000,26000,54000])[rank+1];
    if coalesce((g->'mastery'->>p_agent)::bigint,0)<need then raise exception 'Mastery required';end if;
    cost:=(array[500,1200,2500,4500,8000])[rank+1];mat:=(array[1,3,6,12,20])[rank+1];dur:=(array[15,60,360,1440,2880])[rank+1]::bigint*60000;
   end if;
  end if;
  select x.ord::int-1,x.value into pos,j from jsonb_array_elements(jobs) with ordinality x(value,ord) where x.value->>'kind'=p_kind and x.value->>'agent'=p_agent and x.value->>'id'=p_id limit 1;
  if p_action='start' then
   if j is not null or (select count(*) from jsonb_array_elements(jobs) x where x->>'kind'=p_kind)>=slot_count then raise exception 'No free slot or duplicate job';end if;
   jobs:=jobs||jsonb_build_array(jsonb_build_object('kind',p_kind,'agent',p_agent,'id',p_id,'rank',rank,'start',t,'end',t+dur,'duration',dur));
  else
   if j is null or (j->>'rank')::int is distinct from rank then raise exception 'Job unavailable';end if;
   cost:=0;mat:=0;finish:=(j->>'end')::bigint;b:=j->'boost';
   if b is not null then
    rate:=coalesce((b->>'rate')::int,1);until_ms:=coalesce((b->>'until')::bigint,0);
    elapsed:=greatest(0,least(t,until_ms)-coalesce((b->>'updated')::bigint,t));
    finish:=finish-elapsed*greatest(0,rate-1);
    if t>=until_ms then j:=j-'boost';else j:=jsonb_set(j,'{boost,updated}',to_jsonb(t));end if;
   end if;
   j:=jsonb_set(j,'{end}',to_jsonb(finish));
   if p_action='claim' then
    if finish>t then raise exception 'Work not complete';end if;
    if p_kind='hq' then g:=jsonb_set(g,'{hqFacilities}',coalesce(g->'hqFacilities','{}')||jsonb_build_object(p_id,rank+1));
    elsif p_kind='armory' then
     a:=a||jsonb_build_object('levels',levels||jsonb_build_object(p_id,rank+1),'selected',coalesce(a->>'selected',p_id));
     g:=jsonb_set(g,'{armory}',coalesce(g->'armory','{}')||jsonb_build_object(p_agent,a));
    else
     a:=a||jsonb_build_object('unlocked',unlocked||jsonb_build_array(p_id),'equipped',coalesce(a->'equipped','[]'));
     g:=jsonb_set(g,'{personnelTrees}',coalesce(g->'personnelTrees','{}')||jsonb_build_object(p_agent,a));
    end if;
    jobs:=jobs-pos;
   else
    if finish<=t then raise exception 'Already complete';end if;
    if p_method='credit' then
     rate:=coalesce((h->>'accelerations')::int,0);if rate not between 0 and 2 then raise exception 'Daily limit';end if;
     cost:=(array[200,400,800])[rate+1];h:=jsonb_set(h,'{accelerations}',to_jsonb(rate+1));finish:=greatest(t,finish-600000);
    elsif p_method in ('1','3','8','24') then
     tickets:=h->'tickets';balance:=coalesce((tickets->>p_method)::bigint,0);if balance<1 then raise exception 'No ticket';end if;
     h:=jsonb_set(h,'{tickets}',tickets||jsonb_build_object(p_method,balance-1));finish:=greatest(t,finish-p_method::bigint*3600000);
    elsif p_method in ('b2','b3','b5') then
     rate:=substring(p_method from 2)::int;balance:=case rate when 2 then 10 when 3 then 25 else 60 end;
     if coalesce((h->>'boostHours')::int,0)>=6 or j ? 'boost' or coalesce((g->>'prisms')::bigint,0)<balance then raise exception 'Boost unavailable';end if;
     g:=jsonb_set(g,'{prisms}',to_jsonb((g->>'prisms')::bigint-balance));h:=jsonb_set(h,'{boostHours}',to_jsonb(coalesce((h->>'boostHours')::int,0)+1));
     j:=j||jsonb_build_object('boost',jsonb_build_object('rate',rate,'updated',t,'until',t+3600000));
    else raise exception 'Unknown acceleration';end if;
    jobs:=jsonb_set(jobs,array[pos::text],jsonb_set(j,'{end}',to_jsonb(finish)));
   end if;
  end if;
 end if;
 if coalesce((d->'profile'->>'credits')::bigint,0)<cost or coalesce((g->>material)::bigint,0)<mat then raise exception 'Insufficient materials';end if;
 if cost>0 then d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-cost));end if;
 if mat>0 then g:=jsonb_set(g,array[material],to_jsonb((g->>material)::bigint-mat));end if;
 h:=h||jsonb_build_object('jobs',jobs);
 g:=jsonb_set(g,'{development}',h);d:=jsonb_set(d,'{progression}',g);
 update public.player_saves set save_data=d where user_id=u returning save_version into v;
 return jsonb_build_object('save_data',d,'save_version',v);
end $$;
revoke all on function public.aiu_development_action(bigint,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.aiu_development_action(bigint,text,text,text,text,text) to authenticated;
commit;
select to_regprocedure('public.aiu_development_action(bigint,text,text,text,text,text)') is not null as rpc_created,
has_function_privilege('authenticated','public.aiu_development_action(bigint,text,text,text,text,text)','EXECUTE') as authenticated_access,
not has_function_privilege('anon','public.aiu_development_action(bigint,text,text,text,text,text)','EXECUTE') as anonymous_blocked;
