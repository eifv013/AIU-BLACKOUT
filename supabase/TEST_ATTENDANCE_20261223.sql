-- 2026-12-23 출석체크 (TEST). 28일 주기, 한국 날짜 기준. 판정과 지급은 모두 서버.
-- 표: aiu_attendance(계정별 현재 주기 시작일), aiu_attendance_claims(받은 날, 중복 방지), aiu_season_pass(패스 보유, 결제 연결 때 채움)
create table if not exists public.aiu_attendance(user_id uuid primary key references auth.users(id) on delete cascade, start_day date not null, updated_at timestamptz not null default now());
create table if not exists public.aiu_attendance_claims(user_id uuid not null references auth.users(id) on delete cascade, start_day date not null, day smallint not null check(day between 1 and 28), kind text not null check(kind in ('today','early','fill')), price integer not null default 0 check(price>=0), claimed_at timestamptz not null default now(), primary key(user_id,start_day,day));
create table if not exists public.aiu_season_pass(user_id uuid primary key references auth.users(id) on delete cascade, until_at timestamptz not null, created_at timestamptz not null default now());
alter table public.aiu_attendance enable row level security;alter table public.aiu_attendance_claims enable row level security;alter table public.aiu_season_pass enable row level security;
revoke all on public.aiu_attendance,public.aiu_attendance_claims,public.aiu_season_pass from public,anon,authenticated;

-- 보상표: [재화, 수량] 28일
create or replace function public.aiu_attendance_rewards() returns jsonb language sql immutable set search_path to '' as $f$
select '[["credits",10000],["cores",10],["parts",200],["ticket8",1],["alloy",15],["tacticalData",20],["moduleTickets",2],
["credits",15000],["cores",15],["parts",250],["ticket8",1],["alloy",20],["residualCore",15],["prisms",50],
["credits",20000],["cores",20],["parts",300],["ticket8",2],["alloy",25],["tacticalData",30],["moduleTickets",3],
["credits",30000],["cores",30],["parts",500],["ticket24",1],["alloy",30],["residualCore",30],["moduleTickets",10]]'::jsonb $f$;

-- 출석 보충 가격: 못 받은 날이 n일이면 하루 n*10(최대 50). 한 번에 k일을 채우면 n, n-1, ... 순서로 더함
create or replace function public.aiu_attendance_price(p_missed integer,p_count integer) returns integer language sql immutable set search_path to '' as $f$
select coalesce(sum(least(50,x*10)),0)::integer from generate_series(p_missed-p_count+1,p_missed) x where p_count>0 and p_missed>=p_count $f$;

-- 현재 주기 시작일(28일이 지났으면 오늘부터 새 주기)
create or replace function public.aiu_attendance_begin(p_user uuid) returns date language plpgsql security definer set search_path to '' as $f$
declare d date:=(now() at time zone 'Asia/Seoul')::date; st date;
begin
  insert into public.aiu_attendance(user_id,start_day) values(p_user,d) on conflict do nothing;
  select a.start_day into st from public.aiu_attendance a where a.user_id=p_user for update;
  if d-st>=28 or d<st then update public.aiu_attendance set start_day=d,updated_at=now() where user_id=p_user; st:=d; end if;
  return st;
end $f$;

create or replace function public.aiu_attendance_status() returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'Asia/Seoul')::date; st date; today integer; got jsonb; n integer; sd jsonb; dl jsonb; done integer:=0; pass boolean;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  st:=public.aiu_attendance_begin(uid); today:=d-st+1;
  select coalesce(jsonb_agg(c.day order by c.day),'[]'::jsonb),count(*) filter(where c.day<today) into got,n from public.aiu_attendance_claims c where c.user_id=uid and c.start_day=st;
  n:=today-1-n;
  select save_data#>'{progression,daily}' into dl from public.player_saves where user_id=uid;
  if dl->>'id'=d::text then select count(*)::integer into done from public.aiu_mission_table t where t.category='daily' and t.reward_id<>'all' and public.aiu_r130_num(dl->t.reward_id)>=t.goal; end if;
  pass:=exists(select 1 from public.aiu_season_pass p where p.user_id=uid and p.until_at>now());
  return jsonb_build_object('success',true,'today',today,'claimed',got,'missed',n,'pass',pass,'mission_done',done,
    'mission_total',(select count(*) from public.aiu_mission_table t where t.category='daily' and t.reward_id<>'all'),
    'left',86400-extract(epoch from (now() at time zone 'Asia/Seoul')::time)::integer,'rewards',public.aiu_attendance_rewards());
end $f$;

-- p_days: 받을 날(1~28). 오늘이면 무료, 다음날이면 패스+일일 임무 전체 완료, 지난날이면 프리즘(p_price가 서버 가격과 같아야 함)
create or replace function public.aiu_attendance_claim(p_days integer[],p_price integer,p_version bigint) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare uid uuid:=auth.uid(); s public.player_saves%rowtype; q jsonb; today integer; missed integer; k integer; price integer; g jsonb; w jsonb; x integer; r jsonb; kd text; n bigint; parts bigint:=0; st date; v bigint; how text; path text[];
begin
  if uid is null then raise exception 'Authentication required'; end if;
  k:=coalesce(cardinality(p_days),0);
  if k<1 or k>28 or array_position(p_days,null) is not null or (select count(distinct y) from unnest(p_days) y)<>k then raise exception 'Invalid day'; end if;
  perform public.aiu_require_combat_idle(uid);
  select * into strict s from public.player_saves where user_id=uid for update;
  if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
  q:=public.aiu_attendance_status(); today:=(q->>'today')::integer; missed:=(q->>'missed')::integer;
  select a.start_day into strict st from public.aiu_attendance a where a.user_id=uid;
  if exists(select 1 from public.aiu_attendance_claims c where c.user_id=uid and c.start_day=st and c.day=any(p_days)) then raise exception 'Already claimed'; end if;
  if k=1 and p_days[1]=today then how:='today'; price:=0;
  elsif k=1 and p_days[1]=today+1 and today<28 then
    how:='early'; price:=0;
    if not (q->>'pass')::boolean then raise exception 'Season pass required'; end if;
    if (q->>'mission_done')::integer<(q->>'mission_total')::integer then raise exception 'Daily missions incomplete'; end if;
  elsif (select bool_and(y>=1 and y<today) from unnest(p_days) y) then how:='fill'; price:=public.aiu_attendance_price(missed,k);
  else raise exception 'Invalid day'; end if;
  if p_price is distinct from price then raise exception 'Price changed'; end if;
  g:=s.save_data->'progression'; w:=s.save_data->'profile';
  if price>0 then
    if public.aiu_r130_num(g->'prisms')<price then raise exception 'Insufficient prisms'; end if;
    g:=jsonb_set(g,'{prisms}',to_jsonb(public.aiu_r130_num(g->'prisms')-price),true);
  end if;
  foreach x in array p_days loop
    r:=public.aiu_attendance_rewards()->(x-1); kd:=r->>0; n:=(r->>1)::bigint;
    if kd='credits' then w:=jsonb_set(w,'{credits}',to_jsonb(public.aiu_r130_num(w->'credits')+n),true);
    elsif kd='parts' then parts:=parts+n;
    elsif kd in ('ticket8','ticket24') then
      if jsonb_typeof(g->'development') is distinct from 'object' then g:=jsonb_set(g,'{development}','{}'::jsonb,true); end if;
      if jsonb_typeof(g#>'{development,tickets}') is distinct from 'object' then g:=jsonb_set(g,'{development,tickets}','{}'::jsonb,true); end if;
      path:=array['development','tickets',substr(kd,7)]; g:=jsonb_set(g,path,to_jsonb(public.aiu_r130_num(g#>path)+n),true);
    elsif kd in ('cores','alloy','tacticalData','residualCore','prisms','moduleTickets') then g:=jsonb_set(g,array[kd],to_jsonb(public.aiu_r130_num(g->kd)+n),true);
    else raise exception 'Unknown reward'; end if;
    insert into public.aiu_attendance_claims(user_id,start_day,day,kind,price) values(uid,st,x,how,case when k=1 then price else 0 end);
  end loop;
  if k>1 then update public.aiu_attendance_claims set price=aiu_attendance_claim.p_price where user_id=uid and start_day=st and day=p_days[1]; end if;
  if parts>0 then perform public.aiu_module_v2_ensure(); perform public.aiu_module_v2_bump(parts); end if;
  update public.player_saves set save_data=s.save_data||jsonb_build_object('profile',w,'progression',g) where user_id=uid returning save_data,save_version into s.save_data,v;
  return jsonb_build_object('success',true,'kind',how,'price',price,'days',to_jsonb(p_days),'save_data',s.save_data,'save_version',v,'status',public.aiu_attendance_status());
end $f$;

revoke all on function public.aiu_attendance_rewards(),public.aiu_attendance_price(integer,integer),public.aiu_attendance_begin(uuid),public.aiu_attendance_status(),public.aiu_attendance_claim(integer[],integer,bigint) from public,anon,authenticated;
grant execute on function public.aiu_attendance_status(),public.aiu_attendance_claim(integer[],integer,bigint) to authenticated;
