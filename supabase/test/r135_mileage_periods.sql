-- 2026-12-17 r135: 잔재 상점 주간/월간/무제한 (같은 표, 기간 키 W.../M...)
create or replace function public.aiu_module_mileage_goods_r133()
returns jsonb language sql immutable set search_path to '' as $$
select '[["tk_w",12,10,"moduleTickets",1,"w"],["parts_w",5,10,"parts",100,"w"],["cred_w",5,5,"credits",10000,"w"],["dev8_w",15,3,"ticket8",1,"w"],
["tk_m",15,10,"moduleTickets",1,"m"],["cores_m",30,5,"cores",50,"m"],["dev24_m",40,3,"ticket24",1,"m"],["parts_m",40,5,"parts",1000,"m"],
["tk_u",40,0,"moduleTickets",1,"u"],["parts_u",5,0,"parts",50,"u"],["cred_u",3,0,"credits",5000,"u"]]'::jsonb $$;

create or replace function public.aiu_module_mileage_key_r135(p text)
returns text language sql stable set search_path to '' as $$
select case p when 'm' then 'M'||to_char((now() at time zone 'Asia/Seoul'),'YYYY-MM')
  else 'W'||to_char(date_trunc('week',(now() at time zone 'Asia/Seoul')),'YYYY-MM-DD') end $$;

create or replace function public.aiu_module_mileage_shop_r133()
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  a:=public.aiu_module_v2_ensure();
  return jsonb_build_object('mileage',a.mileage,'week',public.aiu_module_mileage_key_r135('w'),'month',public.aiu_module_mileage_key_r135('m'),
    'bought',coalesce((select jsonb_object_agg(item,n) from public.aiu_module_mileage_buys where user_id=uid and week in (public.aiu_module_mileage_key_r135('w'),public.aiu_module_mileage_key_r135('m'))),'{}'::jsonb),
    'ad_used',exists(select 1 from public.aiu_module_ad_pulls where user_id=uid and day=(now() at time zone 'Asia/Seoul')::date));
end $$;

create or replace function public.aiu_module_mileage_buy_r133(p_item text,p_expected_version bigint,p_revision bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; s public.player_saves%rowtype; f public.player_saves%rowtype;
  g jsonb; cost int; lim int; kind text; qty bigint; per text; pk text; used int; path text[]; d jsonb;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  select x into g from jsonb_array_elements(public.aiu_module_mileage_goods_r133()) x where x->>0=p_item;
  if g is null then raise exception 'Invalid item'; end if;
  cost:=(g->>1)::int; lim:=(g->>2)::int; kind:=g->>3; qty:=(g->>4)::bigint; per:=g->>5;
  select * into strict s from public.player_saves where user_id=uid for update;
  a:=public.aiu_module_v2_begin(p_revision);
  if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  if a.mileage<cost then raise exception 'Insufficient mileage'; end if;
  if per<>'u' then
    pk:=public.aiu_module_mileage_key_r135(per);
    select coalesce(n,0) into used from public.aiu_module_mileage_buys where user_id=uid and week=pk and item=p_item;
    if coalesce(used,0)>=lim then raise exception '%', case per when 'm' then 'Monthly limit' else 'Weekly limit' end; end if;
    insert into public.aiu_module_mileage_buys(user_id,week,item,n) values(uid,pk,p_item,1)
      on conflict(user_id,week,item) do update set n=public.aiu_module_mileage_buys.n+1;
  end if;
  update public.aiu_tactical_module_accounts set mileage=mileage-cost where user_id=uid;
  if kind='parts' then
    perform public.aiu_module_v2_bump(qty); f:=s;
  else
    path:=case kind when 'moduleTickets' then '{progression,moduleTickets}' when 'cores' then '{progression,cores}'
      when 'credits' then '{profile,credits}' when 'ticket8' then '{progression,development,tickets,8}' when 'ticket24' then '{progression,development,tickets,24}' end;
    d:=s.save_data;
    if kind in ('ticket8','ticket24') and jsonb_typeof(d#>'{progression,development,tickets}') is distinct from 'object' then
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
revoke all on function public.aiu_module_mileage_key_r135(text) from public,anon;

-- 잔재 지급량: 등급별 1/2/5/15/40 (기존: 1회당 1)
do $do$ declare d text; begin
 d:=pg_get_functiondef('public.aiu_module_v2_gacha(int,bigint,bigint)'::regprocedure);
 if position('rem_got' in d)=0 then
  d:=replace(d,'best int:=0;','best int:=0; rem_got int:=0;');
  d:=replace(d,' g:=grades[i]; m:=mods[i];',' g:=grades[i]; m:=mods[i]; rem_got:=rem_got+(array[1,2,5,15,40])[g+1];');
  d:=replace(d,'mileage=mileage+p_count','mileage=mileage+rem_got');
  d:=replace(d,'''parts_gained'',gained,','''parts_gained'',gained,''remnant'',rem_got,');
  execute d;
 end if; end $do$;
