-- 18_SHOP_VALIDATION: atomic purchases and durable per-period counters.
-- Existing wallet and stock remain in canonical save; direct client wallet edits
-- are not yet fully blocked. Receipts are authoritative for this RPC only.
begin;
create table if not exists public.aiu_shop_receipts (
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 product_id text not null,
 period_key text not null,
 purchased_at timestamptz not null default clock_timestamp(),
 primary key(user_id,request_id)
);
create index if not exists aiu_shop_receipt_period on public.aiu_shop_receipts(user_id,product_id,period_key);
create table if not exists public.aiu_shop_counts (
 user_id uuid not null references auth.users(id) on delete cascade,
 product_id text not null,
 period_key text not null,
 purchased integer not null check(purchased>=0),
 primary key(user_id,product_id,period_key)
);
alter table public.aiu_shop_receipts enable row level security;
alter table public.aiu_shop_counts enable row level security;
revoke all on public.aiu_shop_receipts,public.aiu_shop_counts from public,anon,authenticated;
create or replace function public.aiu_shop_purchase(p_version bigint,p_product text,p_request uuid,p_period text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); s public.player_saves%rowtype; cfg record;
 d jsonb; g jsonb; w jsonb; q jsonb; stock jsonb; dev jsonb; tickets jsonb;
 day_key text; week_key text; period_key_value text; today date;
 used_count integer; v bigint; balance bigint; k text; prior_product text;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_request is null or p_product is null then raise exception 'Invalid purchase'; end if;
 select * into cfg from (values
 ('free','credits',0,1,'daily','credit',100),
 ('heal','credits',350,3,'daily','heal',1),
 ('ammo','credits',500,3,'daily','ammo',1),
 ('scan','credits',400,3,'daily','scan',1),
 ('artifact','cores',3,3,'weekly','artifact',1),
 ('core','credits',2000,5,'weekly','core',1),
 ('credit','prisms',5,3,'weekly','credit',1000),
 ('supply','prisms',8,3,'weekly','bundle',1),
 ('dev1','credits',1500,5,'weekly','ticket1',1),
 ('dev3','cores',5,3,'weekly','ticket3',1),
 ('dev8','prisms',15,2,'weekly','ticket8',1),
 ('dev24','prisms',40,1,'weekly','ticket24',1)
 ) c(id,currency,cost,quota,period,item,quantity) where c.id=p_product;
 if not found then raise exception 'Unknown product'; end if;
 select * into strict s from public.player_saves where user_id=u for update;
 select product_id into prior_product from public.aiu_shop_receipts where user_id=u and request_id=p_request;
 if found then
  if prior_product is distinct from p_product then raise exception 'Request already used'; end if;
  return jsonb_build_object('save_data',s.save_data,'save_version',s.save_version,'duplicate',true);
 end if;
 if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
 today:=(clock_timestamp() at time zone 'Asia/Seoul')::date;
 day_key:=today::text;week_key:=(today-(extract(isodow from today)::integer-1))::text;
 period_key_value:=case cfg.period when 'daily' then day_key else week_key end;
 if p_period is distinct from period_key_value then raise exception 'Shop period changed'; end if;
 d:=s.save_data;g:=d->'progression';w:=d->'profile';
 q:=coalesce(g->'shop','{}'::jsonb);
 if q->>'day' is distinct from day_key then q:=q||jsonb_build_object('day',day_key,'daily','{}'::jsonb);end if;
 if q->>'week' is distinct from week_key then q:=q||jsonb_build_object('week',week_key,'weekly','{}'::jsonb);end if;
 q:=q||jsonb_build_object('daily',coalesce(q->'daily','{}'::jsonb),'weekly',coalesce(q->'weekly','{}'::jsonb));
 stock:=coalesce(q->'stock','{}'::jsonb);
 -- Adopt prior purchases conservatively, then retain the maximum durable count.
 insert into public.aiu_shop_counts(user_id,product_id,period_key,purchased)
 values(u,p_product,period_key_value,greatest(0,coalesce((q->cfg.period->>p_product)::integer,0)))
 on conflict(user_id,product_id,period_key) do update
 set purchased=greatest(public.aiu_shop_counts.purchased,excluded.purchased)
 returning purchased into used_count;
 if used_count>=cfg.quota then raise exception 'Purchase limit reached'; end if;
 if cfg.currency='credits' then balance:=coalesce((w->>'credits')::bigint,0);
 else balance:=coalesce((g->>cfg.currency)::bigint,0);end if;
 if balance<cfg.cost then raise exception 'Insufficient currency';end if;
 if cfg.currency='credits' then w:=jsonb_set(w,'{credits}',to_jsonb(balance-cfg.cost));
 else g:=jsonb_set(g,array[cfg.currency],to_jsonb(balance-cfg.cost));end if;
 if cfg.item='credit' then
  w:=jsonb_set(w,'{credits}',to_jsonb(coalesce((w->>'credits')::bigint,0)+cfg.quantity));
 elsif cfg.item='core' then
  g:=jsonb_set(g,'{cores}',to_jsonb(coalesce((g->>'cores')::bigint,0)+cfg.quantity));
 elsif cfg.item like 'ticket%' then
  k:=substring(cfg.item from 7);dev:=coalesce(g->'development','{}'::jsonb);
  tickets:=coalesce(dev->'tickets','{}'::jsonb);
  tickets:=tickets||jsonb_build_object(k,coalesce((tickets->>k)::bigint,0)+cfg.quantity);
  g:=jsonb_set(g,'{development}',dev||jsonb_build_object('tickets',tickets));
 else
  foreach k in array (case when cfg.item='bundle' then array['heal','ammo','scan'] else array[cfg.item] end) loop
   balance:=coalesce((stock->>k)::bigint,0);
   if balance<0 or balance+cfg.quantity>10 then raise exception 'Stock capacity reached';end if;
   stock:=stock||jsonb_build_object(k,balance+cfg.quantity);
  end loop;
 end if;
 q:=jsonb_set(q,array[cfg.period,p_product],to_jsonb(used_count+1));
 q:=q||jsonb_build_object('stock',stock);
 g:=jsonb_set(g,'{shop}',q);
 d:=d||jsonb_build_object('profile',w,'progression',g);
 update public.aiu_shop_counts set purchased=used_count+1 where user_id=u and product_id=p_product and period_key=period_key_value;
 insert into public.aiu_shop_receipts(user_id,request_id,product_id,period_key) values(u,p_request,p_product,period_key_value);
 update public.player_saves set save_data=d where user_id=u returning save_version into v;
 return jsonb_build_object('save_data',d,'save_version',v,'duplicate',false);
end;
$$;
revoke all on function public.aiu_shop_purchase(bigint,text,uuid,text) from public,anon,authenticated;
grant execute on function public.aiu_shop_purchase(bigint,text,uuid,text) to authenticated;
commit;
select to_regprocedure('public.aiu_shop_purchase(bigint,text,uuid,text)') is not null as rpc_created,
has_function_privilege('authenticated','public.aiu_shop_purchase(bigint,text,uuid,text)','EXECUTE') as authenticated_access,
not has_table_privilege('authenticated','public.aiu_shop_receipts','INSERT') and not has_table_privilege('authenticated','public.aiu_shop_counts','UPDATE') and not has_function_privilege('anon','public.aiu_shop_purchase(bigint,text,uuid,text)','EXECUTE') as direct_access_blocked;
