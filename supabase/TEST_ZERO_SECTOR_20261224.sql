-- 2026-12-24 제로 섹터 (TEST). 하강(deep), 봉쇄(hold), 격전(raid), 추격(nem). 횟수, 침식 진행, 처형자 레벨, 보상 계산은 모두 서버.
-- 화면(tools/ui/zero1224/zero.js)은 전투 결과(층, 계약, 시간, 부위)만 보낸다. 날짜는 한국 날짜, 봉쇄 지도는 매주 월요일 0시에 초기화.
create table if not exists public.aiu_zero_state(user_id uuid primary key references auth.users(id) on delete cascade, week date not null, hold_at timestamptz not null default now(), corr numeric[] not null, assign jsonb not null default '{}'::jsonb, got integer[] not null default '{}', nem_lv integer not null default 1 check(nem_lv between 1 and 10), nem_wd numeric not null default 1, nem_met boolean not null default false, updated_at timestamptz not null default now());
create table if not exists public.aiu_zero_runs(run_id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, kind text not null check(kind in ('deep','hold','raid','nem')), arg jsonb not null, day date not null, begun_at timestamptz not null default now(), done_at timestamptz, counted boolean not null default false, prism boolean not null default false, payload jsonb, rewards jsonb);
create index if not exists aiu_zero_runs_day on public.aiu_zero_runs(user_id,day);
alter table public.aiu_zero_state enable row level security;alter table public.aiu_zero_runs enable row level security;
revoke all on public.aiu_zero_state,public.aiu_zero_runs from public,anon,authenticated;

create or replace function public.aiu_zero_limit(p_kind text) returns integer language sql immutable set search_path to '' as $f$ select case p_kind when 'deep' then 3 when 'hold' then 5 when 'raid' then 2 when 'nem' then 3 else 0 end $f$;
-- 요원 속성(게임 TRAIT_MAP과 같은 값. 바꿀 때 같이 바꿀 것)
create or replace function public.aiu_zero_traits() returns jsonb language sql immutable set search_path to '' as $f$
select '{"vesper":[4,5],"nightfall":[0,3],"blaze":[0,6],"longshot":[1,3],"rampart":[2,4],"halo":[5,2],"scanner":[5,4],"breaker":[6,0],"echo":[7,5],"inferno":[0,4],"frost":[4,2],"anchor":[6,2],"thunder":[3,0],"vortex":[4,7],"requiem":[6,0],"ironside":[2,6],"blackbox":[7,4],"ghost":[3,1],"judge":[1,6],"aegis":[2,5],"oracle":[5,7],"eclipse":[7,0],"reaper":[3,0],"bolt":[0,3],"phantom":[3,7],"titan":[6,2],"exorcist":[7,1]}'::jsonb $f$;
create or replace function public.aiu_zero_corr0() returns numeric[] language sql immutable set search_path to '' as $f$
select array[4,4,8,12,16,14,18,22,26,40,28,32,36,48,72,42,46,66,84,100]::numeric[] $f$;

-- 처형자 현상금
create or replace function public.aiu_zero_bounty(l integer) returns jsonb language sql immutable set search_path to '' as $f$
select jsonb_build_object('credits',2500*l,'alloy',3*l,'residualCore',5*l)||case when l>=3 then jsonb_build_object('moduleTickets',l-2) else '{}'::jsonb end $f$;
-- 보상 더하기: b + v*k (반올림)
create or replace function public.aiu_zero_add(b jsonb,v jsonb,k numeric default 1) returns jsonb language sql immutable set search_path to '' as $f$
select coalesce(jsonb_object_agg(q.key,q.n),'{}'::jsonb) from (select x.key,sum(x.n)::bigint n from (select key,(value#>>'{}')::numeric n from jsonb_each(b) union all select key,round((value#>>'{}')::numeric*k) from jsonb_each(v)) x group by x.key) q $f$;

-- 상태 줄을 잠그고, 지난 시간만큼 침식을 진행(1시간 단위). 하루 변화 = 비율 x 3.6%. 새 주는 처음 들어온 때부터 진행
create or replace function public.aiu_zero_touch(p_user uuid) returns public.aiu_zero_state language plpgsql security definer set search_path to '' as $f$
declare z public.aiu_zero_state%rowtype; wk date:=date_trunc('week',now() at time zone 'Asia/Seoul')::date; h numeric; dt numeric; c numeric[]; d numeric[]; s integer; v numeric; a text; tr jsonb:=public.aiu_zero_traits(); base numeric[]:='{}'; begin
  insert into public.aiu_zero_state(user_id,week,corr) values(p_user,wk,public.aiu_zero_corr0()) on conflict do nothing;
  select * into strict z from public.aiu_zero_state where user_id=p_user for update;
  if z.week<>wk then
    update public.aiu_zero_state set week=wk,hold_at=now(),corr=public.aiu_zero_corr0(),got='{}' where user_id=p_user returning * into z;
  end if;
  h:=extract(epoch from (now()-z.hold_at))/3600.0;
  if h<=0 then return z; end if;
  for s in 0..19 loop
    v:=1.4+(s/5)*0.7;
    for a in select jsonb_array_elements_text(coalesce(z.assign->(s::text),'[]'::jsonb)) loop v:=v-2.2-case when tr->a @> to_jsonb((s*3+1)%8) then 1.9 else 0 end; end loop;
    base:=base||v;
  end loop;
  c:=z.corr;
  while h>0 loop
    dt:=least(1,h); h:=h-dt; d:=c;
    for s in 0..19 loop
      if c[s+1]<100 then
        v:=base[s+1];
        if s%5>0 and c[s]>=70 then v:=v+1.2; end if;
        if s%5<4 and c[s+2]>=70 then v:=v+1.2; end if;
        if s>=5 and c[s-4]>=70 then v:=v+1.2; end if;
        if s<15 and c[s+6]>=70 then v:=v+1.2; end if;
        d[s+1]:=greatest(0,least(100,c[s+1]+v*0.15*dt));
      end if;
    end loop;
    c:=d;
  end loop;
  update public.aiu_zero_state set corr=c,hold_at=now(),updated_at=now() where user_id=p_user returning * into z;
  return z;
end $f$;

create or replace function public.aiu_zero_left(p_user uuid) returns jsonb language sql stable security definer set search_path to '' as $f$
select jsonb_object_agg(k,greatest(0,public.aiu_zero_limit(k)-(select count(*) from public.aiu_zero_runs r where r.user_id=p_user and r.kind=k and r.counted and r.day=(now() at time zone 'Asia/Seoul')::date))) from unnest(array['deep','hold','raid','nem']) k $f$;

create or replace function public.aiu_zero_view(p_user uuid,z public.aiu_zero_state) returns jsonb language sql stable security definer set search_path to '' as $f$
select jsonb_build_object('success',true,'left',public.aiu_zero_left(p_user),'corr',(select jsonb_agg(round(x,3) order by o) from unnest(z.corr) with ordinality t(x,o)),'assign',z.assign,'got',to_jsonb(z.got),
 'nem',jsonb_build_object('lv',z.nem_lv,'wd',round(z.nem_wd,4),'met',z.nem_met),
 'prism',not exists(select 1 from public.aiu_zero_runs r where r.user_id=p_user and r.prism and r.day=(now() at time zone 'Asia/Seoul')::date),
 'reset',greatest(0,extract(epoch from (((z.week+7)::timestamp at time zone 'Asia/Seoul')-now()))::integer),
 'day_left',86400-extract(epoch from (now() at time zone 'Asia/Seoul')::time)::integer,
 'module',public.aiu_module_v2_effects(p_user)) $f$;

create or replace function public.aiu_zero_status() returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid:=auth.uid(); z public.aiu_zero_state%rowtype; begin
  if uid is null then raise exception 'Authentication required'; end if;
  z:=public.aiu_zero_touch(uid); return public.aiu_zero_view(uid,z);
end $f$;

-- 요원 목록 확인: 가진 요원만, 겹치지 않게, 1~3명
create or replace function public.aiu_zero_team_ok(p_user uuid,t jsonb,p_max integer) returns boolean language sql stable security definer set search_path to '' as $f$
select jsonb_typeof(t)='array' and jsonb_array_length(t) between 1 and p_max and (select count(distinct x)=count(*) from jsonb_array_elements_text(t) x)
 and not exists(select 1 from jsonb_array_elements_text(t) x where not (public.aiu_zero_traits() ? x) or not ((select save_data#>'{progression,owned}' from public.player_saves where user_id=p_user) ? x)) $f$;

-- 봉쇄 배치 전체를 한 번에 저장(최대 6섹터, 요원은 한 곳에만)
create or replace function public.aiu_zero_assign(p_assign jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid:=auth.uid(); z public.aiu_zero_state%rowtype; al jsonb; begin
  if uid is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(p_assign) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_assign))>6 or exists(select 1 from jsonb_each(p_assign) e where e.key !~ '^(1?[0-9])$' or (case when jsonb_typeof(e.value)='array' then jsonb_array_length(e.value) not between 1 and 3 else true end)) then raise exception 'Invalid assignment'; end if;
  select coalesce(jsonb_agg(x),'[]'::jsonb) into al from jsonb_each(p_assign) e, jsonb_array_elements(e.value) x;
  if jsonb_array_length(al)>0 and not public.aiu_zero_team_ok(uid,al,18) then raise exception 'Invalid assignment'; end if;
  z:=public.aiu_zero_touch(uid);
  update public.aiu_zero_state set assign=p_assign where user_id=uid returning * into z;
  return public.aiu_zero_view(uid,z);
end $f$;

create or replace function public.aiu_zero_begin(p_kind text,p_arg jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid:=auth.uid(); z public.aiu_zero_state%rowtype; unl integer; i integer; sq jsonb; id uuid; a jsonb; d date:=(now() at time zone 'Asia/Seoul')::date; begin
  if uid is null then raise exception 'Authentication required'; end if;
  if public.aiu_zero_limit(p_kind)=0 or jsonb_typeof(p_arg) is distinct from 'object' then raise exception 'Invalid operation'; end if;
  perform public.aiu_require_combat_idle(uid);
  z:=public.aiu_zero_touch(uid);
  if (public.aiu_zero_left(uid)->>p_kind)::integer<1 then raise exception 'Daily limit'; end if;
  select greatest(0,least(19,coalesce((save_data#>>'{progression,sectorUnlocked}')::integer,0))) into strict unl from public.player_saves where user_id=uid;
  if p_kind in ('deep','nem') then
    if not public.aiu_zero_team_ok(uid,p_arg->'team',3) or jsonb_array_length(p_arg->'team')<>3 then raise exception 'Invalid squad'; end if;
    a:=jsonb_build_object('team',p_arg->'team');
    if p_kind='deep' then i:=(p_arg->>'chap')::integer; if i is null or i not between 0 and 3 or i*5>unl then raise exception 'Chapter locked'; end if; a:=a||jsonb_build_object('chap',i); end if;
  elsif p_kind='raid' then
    i:=(p_arg->>'rb')::integer; if i is null or i not between 0 and 3 or i*5>unl then raise exception 'Chapter locked'; end if;
    if coalesce((p_arg->>'rd')::integer,-1) not in (0,1,2) or jsonb_typeof(p_arg->'squads') is distinct from 'array' or jsonb_array_length(p_arg->'squads')<>3 then raise exception 'Invalid squad'; end if;
    select jsonb_agg(x) into sq from jsonb_array_elements(p_arg->'squads') s, jsonb_array_elements(s) x;
    if exists(select 1 from jsonb_array_elements(p_arg->'squads') s where jsonb_array_length(s) not between 1 and 3) or not public.aiu_zero_team_ok(uid,sq,9) then raise exception 'Invalid squad'; end if;
    a:=jsonb_build_object('rb',i,'rd',(p_arg->>'rd')::integer,'squads',p_arg->'squads');
  else
    i:=(p_arg->>'s')::integer; if i is null or i not between 0 and 19 then raise exception 'Invalid sector'; end if;
    if jsonb_array_length(coalesce(z.assign->(i::text),'[]'::jsonb))<1 then raise exception 'Invalid squad'; end if;
    a:=jsonb_build_object('s',i,'c',round(z.corr[i+1],3),'dead',z.corr[i+1]>=100);
  end if;
  insert into public.aiu_zero_runs(user_id,kind,arg,day) values(uid,p_kind,a,d) returning run_id into id;
  return public.aiu_zero_view(uid,z)||jsonb_build_object('run',id,'arg',a);
end $f$;

-- 지급: 지갑과 모듈 부품
create or replace function public.aiu_zero_grant(p_user uuid,r jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare s public.player_saves%rowtype; g jsonb; w jsonb; k text; n bigint; v bigint; begin
  select * into strict s from public.player_saves where user_id=p_user for update;
  g:=s.save_data->'progression'; w:=s.save_data->'profile'; v:=s.save_version;
  if exists(select 1 from jsonb_each(r) e where (e.value#>>'{}')::bigint>0) then
    for k,n in select e.key,(e.value#>>'{}')::bigint from jsonb_each(r) e loop
      if n<=0 then continue; end if;
      if k='credits' then w:=jsonb_set(w,'{credits}',to_jsonb(public.aiu_r130_num(w->'credits')+n),true);
      elsif k='parts' then perform public.aiu_module_v2_ensure(); perform public.aiu_module_v2_bump(n);
      elsif k in ('cores','alloy','tacticalData','residualCore','prisms','moduleTickets') then g:=jsonb_set(g,array[k],to_jsonb(public.aiu_r130_num(g->k)+n),true);
      else raise exception 'Unknown reward'; end if;
    end loop;
    update public.player_saves set save_data=s.save_data||jsonb_build_object('profile',w,'progression',g) where user_id=p_user returning save_data,save_version into s.save_data,v;
  end if;
  return jsonb_build_object('save_data',s.save_data,'save_version',v);
end $f$;

-- p 내용: deep {w:'win|out|fail',rooms:[종류...],pacts:[[층,이름]...],brk,nem:{r,wd}} / hold {w:'win|fail|lost',cv,brk,nem} / raid {w,t,brk} / nem {nem:{r,wd}}
create or replace function public.aiu_zero_finish(p_run uuid,p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid:=auth.uid(); q public.aiu_zero_runs%rowtype; z public.aiu_zero_state%rowtype; r jsonb:='{}'::jsonb; el numeric; w text; i integer; n integer; m numeric:=1; cm numeric; k text; ch integer; b integer; ln integer; lv integer; nr text; wd numeric; cnt boolean:=false; pr boolean:=false; g integer; t numeric; gm numeric; c0 numeric; cv numeric; dead boolean; pc jsonb; pv jsonb:='{"swarm":0.5,"rush":0.6,"blood":0.8,"dark":0.6,"bomb":1,"elite":1.2}'::jsonb; d date:=(now() at time zone 'Asia/Seoul')::date; begin
  if uid is null then raise exception 'Authentication required'; end if;
  perform public.aiu_require_combat_idle(uid);
  select * into q from public.aiu_zero_runs where run_id=p_run and user_id=uid for update;
  if not found then raise exception 'Unknown run'; end if;
  z:=public.aiu_zero_touch(uid);
  if q.done_at is not null then return public.aiu_zero_view(uid,z)||public.aiu_zero_grant(uid,'{}'::jsonb)||jsonb_build_object('rewards',q.rewards,'duplicate',true); end if;
  if jsonb_typeof(p) is distinct from 'object' or q.begun_at<now()-interval '6 hours' then raise exception 'Invalid result'; end if;
  el:=extract(epoch from (now()-q.begun_at)); w:=p->>'w'; b:=greatest(0,least(3,coalesce((p->>'brk')::integer,0)));
  nr:=p#>>'{nem,r}'; wd:=greatest(0,least(1,coalesce((p#>>'{nem,wd}')::numeric,1))); lv:=z.nem_lv;
  if nr is not null and nr not in ('win','run','lose') then raise exception 'Invalid result'; end if;
  if q.kind='deep' then
    if jsonb_typeof(p->'rooms') is distinct from 'array' or jsonb_typeof(p->'pacts') is distinct from 'array' then raise exception 'Invalid result'; end if;
    pc:=p->'pacts'; ch:=(q.arg->>'chap')::integer; cm:=1+ch*0.35; ln:=jsonb_array_length(p->'rooms');
    if w is null or w not in ('win','out','fail') or ln>6 or (w='win' and ln<>6) or (w='out' and ln<1) then raise exception 'Invalid result'; end if;
    if jsonb_array_length(pc)>5 or (select count(distinct y->>0)<>count(*) or count(distinct y->>1)<>count(*) from jsonb_array_elements(pc) y) or exists(select 1 from jsonb_array_elements(pc) y where not (pv ? (y->>1)) or (y->>0)::integer not between 1 and 5 or (y->>0)::integer>ln) then raise exception 'Invalid result'; end if;
    n:=0;
    for i in 0..ln-1 loop
      k:=p->'rooms'->>i; if k is null or k not in ('relic','elite','train','supply','shop','heal') then raise exception 'Invalid result'; end if;
      if k in ('shop','heal') then continue; end if; n:=n+1;
      select 1+coalesce(sum((pv->>(y->>1))::numeric),0) into m from jsonb_array_elements(pc) y where (y->>0)::integer<=i;
      r:=public.aiu_zero_add(r,jsonb_build_object('credits',(500+i*110)*cm,'parts',(9+i*3)*cm)||(case when k='elite' then jsonb_build_object('alloy',2*cm,'tacticalData',3*cm) else '{}'::jsonb end),m);
    end loop;
    if el<(n*4+(case when w='win' then 8 else 0 end)) then raise exception 'Too fast'; end if;
    if nr='win' then r:=public.aiu_zero_add(r,public.aiu_zero_bounty(lv)); end if;
    select 1+coalesce(sum((pv->>(y->>1))::numeric),0) into m from jsonb_array_elements(pc) y;
    if w='win' then
      r:=public.aiu_zero_add(r,jsonb_build_object('credits',4500*cm,'parts',55*cm,'alloy',5*cm,'tacticalData',6*cm),m*(case when b&2=2 then 1.5 else 1 end));
      pr:=not exists(select 1 from public.aiu_zero_runs y where y.user_id=uid and y.prism and y.day=d);
      r:=public.aiu_zero_add(r,jsonb_build_object('moduleTickets',(case when ch>1 then 2 else 1 end))||(case when pr then '{"prisms":10}'::jsonb else '{}'::jsonb end));
    elsif w='fail' then
      if jsonb_array_length(pc)>0 then r:='{}'::jsonb; else select coalesce(jsonb_object_agg(e.key,floor((e.value#>>'{}')::numeric/2)) filter(where floor((e.value#>>'{}')::numeric/2)>0),'{}'::jsonb) into r from jsonb_each(r) e; end if;
    end if;
    cnt:=r<>'{}'::jsonb;
  elsif q.kind='raid' then
    i:=(q.arg->>'rd')::integer; t:=(p->>'t')::numeric;
    if w='win' then
      if t is null or t<5 or t>95 or el<t-1 then raise exception 'Too fast'; end if;
      g:=(case when t<=38 then 0 when t<=52 then 1 when t<=70 then 2 else 3 end); gm:=(array[1.5,1.25,1,0.8])[g+1]*(case when b&2=2 then 1.5 else 1 end);
      r:=public.aiu_zero_add(r,jsonb_build_object('credits',(array[6000,11000,18000])[i+1],'alloy',(array[6,11,18])[i+1],'tacticalData',(array[6,11,18])[i+1],'residualCore',(array[8,15,25])[i+1]),gm);
      if i=2 or g=0 then r:=public.aiu_zero_add(r,jsonb_build_object('moduleTickets',(case when i=2 and g=0 then 2 else 1 end))); end if; cnt:=true;
    elsif w is distinct from 'fail' then raise exception 'Invalid result'; end if;
  elsif q.kind='hold' then
    i:=(q.arg->>'s')::integer; c0:=(q.arg->>'c')::numeric; dead:=(q.arg->>'dead')::boolean; cm:=1+(i/5)*0.35;
    if w='win' then
      if el<5 then raise exception 'Too fast'; end if;
      if dead then r:=public.aiu_zero_add(r,jsonb_build_object('credits',5000*cm,'alloy',6*cm),(case when b&2=2 then 1.5 else 1 end)); r:=public.aiu_zero_add(r,'{"moduleTickets":1}'::jsonb); z.corr[i+1]:=35;
      else r:=public.aiu_zero_add(r,jsonb_build_object('credits',2200*cm,'alloy',2*cm,'parts',25*cm)); cv:=greatest(0,c0-3*round(8+c0*0.12),least(100,coalesce((p->>'cv')::numeric,c0))); z.corr[i+1]:=greatest(0,round(cv-40)); end if;
      cnt:=true; if nr='win' then r:=public.aiu_zero_add(r,public.aiu_zero_bounty(lv)); end if;
    elsif w='lost' and not dead then z.corr[i+1]:=100; z.assign:=z.assign-(i::text);
    elsif w is distinct from 'fail' then raise exception 'Invalid result'; end if;
  else
    if nr is null then raise exception 'Invalid result'; end if;
    if nr='win' then
      if el<5 then raise exception 'Too fast'; end if; r:=public.aiu_zero_bounty(lv); cnt:=true;
    end if;
  end if;
  if nr is not null then z.nem_met:=true; z.nem_lv:=(case nr when 'win' then 1 when 'run' then least(10,lv+1) else least(10,lv+2) end); z.nem_wd:=(case nr when 'win' then 1 else wd end); end if;
  if cnt and (public.aiu_zero_left(uid)->>q.kind)::integer<1 then raise exception 'Daily limit'; end if;
  update public.aiu_zero_state set corr=z.corr,assign=z.assign,nem_lv=z.nem_lv,nem_wd=z.nem_wd,nem_met=z.nem_met,updated_at=now() where user_id=uid returning * into z;
  update public.aiu_zero_runs set done_at=now(),day=d,counted=cnt,prism=pr,payload=p,rewards=r where run_id=p_run;
  return public.aiu_zero_grant(uid,r)||public.aiu_zero_view(uid,z)||jsonb_build_object('rewards',r);
end $f$;

-- 안정도 보상(한 주에 한 번씩): 55 크레딧 8,000 / 70 에테르 12 / 85 뽑기권 2 / 95 프리즘 50
create or replace function public.aiu_zero_tier(p_tier integer) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid:=auth.uid(); z public.aiu_zero_state%rowtype; st numeric; r jsonb; begin
  if uid is null then raise exception 'Authentication required'; end if;
  if p_tier is null or p_tier not between 0 and 3 then raise exception 'Invalid tier'; end if;
  perform public.aiu_require_combat_idle(uid);
  z:=public.aiu_zero_touch(uid);
  if p_tier=any(z.got) then raise exception 'Already claimed'; end if;
  select 100-avg(x) into st from unnest(z.corr) x;
  if st<(array[55,70,85,95])[p_tier+1] then raise exception 'Not reached'; end if;
  r:=(array['{"credits":8000}','{"cores":12}','{"moduleTickets":2}','{"prisms":50}'])[p_tier+1]::jsonb;
  update public.aiu_zero_state set got=got||p_tier where user_id=uid returning * into z;
  return public.aiu_zero_grant(uid,r)||public.aiu_zero_view(uid,z)||jsonb_build_object('rewards',r);
end $f$;

revoke all on function public.aiu_zero_limit(text),public.aiu_zero_traits(),public.aiu_zero_corr0(),public.aiu_zero_bounty(integer),public.aiu_zero_add(jsonb,jsonb,numeric),public.aiu_zero_touch(uuid),public.aiu_zero_left(uuid),public.aiu_zero_view(uuid,public.aiu_zero_state),public.aiu_zero_status(),public.aiu_zero_team_ok(uuid,jsonb,integer),public.aiu_zero_assign(jsonb),public.aiu_zero_begin(text,jsonb),public.aiu_zero_grant(uuid,jsonb),public.aiu_zero_finish(uuid,jsonb),public.aiu_zero_tier(integer) from public,anon,authenticated;
grant execute on function public.aiu_zero_status(),public.aiu_zero_assign(jsonb),public.aiu_zero_begin(text,jsonb),public.aiu_zero_finish(uuid,jsonb),public.aiu_zero_tier(integer) to authenticated;
