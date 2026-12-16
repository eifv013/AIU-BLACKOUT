-- 2026-12-16 r133: 모듈 뽑기 마일리지는 Ω 대신 마일리지 상점(다른 재화) / 하루 1회 광고 뽑기
-- 마일리지 Ω 받기 막기
create or replace function public.aiu_module_v2_mileage_claim(p_module text, p_revision bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
begin raise exception 'Mileage claim closed'; end $$;

create table if not exists public.aiu_module_mileage_buys(
  user_id uuid not null references auth.users(id) on delete cascade,
  week text not null, item text not null, n int not null default 0,
  primary key(user_id,week,item));
alter table public.aiu_module_mileage_buys enable row level security;
revoke all on public.aiu_module_mileage_buys from anon,authenticated;

create table if not exists public.aiu_module_ad_pulls(
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null, at timestamptz not null default now(),
  primary key(user_id,day));
alter table public.aiu_module_ad_pulls enable row level security;
revoke all on public.aiu_module_ad_pulls from anon,authenticated;

-- 상점 목록: 항목, 마일리지 값, 주간 한도, 지급 종류, 수량
create or replace function public.aiu_module_mileage_goods_r133()
returns jsonb language sql immutable set search_path to '' as $$
select '[["ticket",40,3,"moduleTickets",1],["parts",10,10,"parts",100],["cores",10,5,"cores",10],["credits",5,5,"credits",10000],["dev8",15,3,"ticket8",1]]'::jsonb $$;

create or replace function public.aiu_module_mileage_week_r133()
returns text language sql stable set search_path to '' as $$
select to_char(date_trunc('week',(now() at time zone 'Asia/Seoul')),'YYYY-MM-DD') $$;

create or replace function public.aiu_module_mileage_shop_r133()
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; wk text:=public.aiu_module_mileage_week_r133();
begin
  if uid is null then raise exception 'Authentication required'; end if;
  a:=public.aiu_module_v2_ensure();
  return jsonb_build_object('mileage',a.mileage,'week',wk,
    'bought',coalesce((select jsonb_object_agg(item,n) from public.aiu_module_mileage_buys where user_id=uid and week=wk),'{}'::jsonb),
    'ad_used',exists(select 1 from public.aiu_module_ad_pulls where user_id=uid and day=(now() at time zone 'Asia/Seoul')::date));
end $$;

create or replace function public.aiu_module_mileage_buy_r133(p_item text,p_expected_version bigint,p_revision bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; s public.player_saves%rowtype; f public.player_saves%rowtype;
  g jsonb; cost int; lim int; kind text; qty bigint; wk text:=public.aiu_module_mileage_week_r133(); used int; path text[]; d jsonb;
begin
  select x into g from jsonb_array_elements(public.aiu_module_mileage_goods_r133()) x where x->>0=p_item;
  if g is null then raise exception 'Invalid item'; end if;
  cost:=(g->>1)::int; lim:=(g->>2)::int; kind:=g->>3; qty:=(g->>4)::bigint;
  select * into strict s from public.player_saves where user_id=uid for update;
  a:=public.aiu_module_v2_begin(p_revision);
  if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  if a.mileage<cost then raise exception 'Insufficient mileage'; end if;
  select coalesce(n,0) into used from public.aiu_module_mileage_buys where user_id=uid and week=wk and item=p_item;
  if coalesce(used,0)>=lim then raise exception 'Weekly limit'; end if;
  insert into public.aiu_module_mileage_buys(user_id,week,item,n) values(uid,wk,p_item,1)
    on conflict(user_id,week,item) do update set n=public.aiu_module_mileage_buys.n+1;
  update public.aiu_tactical_module_accounts set mileage=mileage-cost where user_id=uid;
  if kind='parts' then
    perform public.aiu_module_v2_bump(qty); f:=s;
  else
    path:=case kind when 'moduleTickets' then '{progression,moduleTickets}' when 'cores' then '{progression,cores}'
      when 'credits' then '{profile,credits}' when 'ticket8' then '{progression,development,tickets,8}' end;
    d:=s.save_data;
    if kind='ticket8' and jsonb_typeof(d#>'{progression,development,tickets}') is distinct from 'object' then
      if jsonb_typeof(d#>'{progression,development}') is distinct from 'object' then d:=jsonb_set(d,'{progression,development}','{}'::jsonb,true); end if;
      d:=jsonb_set(d,'{progression,development,tickets}','{}'::jsonb,true);
    end if;
    d:=jsonb_set(d,path,to_jsonb(public.aiu_r130_num(d#>path)+qty),true);
    update public.player_saves set save_data=d where user_id=uid returning * into f;
    perform public.aiu_module_v2_bump(0);
  end if;
  return jsonb_build_object('success',true,'item',p_item,'status',public.aiu_module_v2_status(),'shop',public.aiu_module_mileage_shop_r133(),
    'save_data',f.save_data,'save_version',f.save_version);
end $$;

-- 하루 1회 광고 뽑기(1회): 뽑기 값만큼 프리즘을 잠깐 채운 뒤 기존 보급 함수를 부름(한 트랜잭션)
create or replace function public.aiu_module_ad_gacha_r133(p_expected_version bigint,p_revision bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); s public.player_saves%rowtype; f public.player_saves%rowtype; r jsonb; v_day date:=(now() at time zone 'Asia/Seoul')::date;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  select * into strict s from public.player_saves where user_id=uid for update;
  if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  if exists(select 1 from public.aiu_module_ad_pulls where user_id=uid and aiu_module_ad_pulls.day=v_day) then raise exception 'Ad used'; end if;
  insert into public.aiu_module_ad_pulls(user_id,day) values(uid,v_day);
  update public.player_saves set save_data=jsonb_set(s.save_data,'{progression,prisms}',to_jsonb(public.aiu_r130_num(s.save_data#>'{progression,prisms}')+30),true)
   where user_id=uid returning * into f;
  r:=public.aiu_module_v2_gacha(1,f.save_version,p_revision);
  return r||jsonb_build_object('spent',0,'ad',true);
end $$;

revoke all on function public.aiu_module_mileage_shop_r133(),public.aiu_module_mileage_buy_r133(text,bigint,bigint),public.aiu_module_ad_gacha_r133(bigint,bigint) from public,anon;
grant execute on function public.aiu_module_mileage_shop_r133(),public.aiu_module_mileage_buy_r133(text,bigint,bigint),public.aiu_module_ad_gacha_r133(bigint,bigint) to authenticated;
