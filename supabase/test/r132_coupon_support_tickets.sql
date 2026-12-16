-- 2026-12-16 TEST: 쿠폰, 고객센터, 모듈 뽑기권
-- ── 모듈 뽑기권: progression.moduleTickets (서버만 바꿈) ──
create or replace function public.aiu_guard_module_tickets_r132()
returns trigger language plpgsql set search_path to '' as $$
begin
  if current_user not in ('authenticated','anon') then return NEW; end if;
  if jsonb_typeof(NEW.save_data->'progression')<>'object' then return NEW; end if;
  if TG_OP='INSERT' then
    NEW.save_data:=jsonb_set(NEW.save_data,'{progression,moduleTickets}','0'::jsonb,true);
  elsif (NEW.save_data#>'{progression,moduleTickets}') is distinct from (OLD.save_data#>'{progression,moduleTickets}') then
    NEW.save_data:=case when OLD.save_data#>'{progression,moduleTickets}' is null
      then NEW.save_data #- '{progression,moduleTickets}'
      else jsonb_set(NEW.save_data,'{progression,moduleTickets}',OLD.save_data#>'{progression,moduleTickets}',true) end;
  end if;
  return NEW;
end $$;
drop trigger if exists aiu_guard_module_tickets_r132 on public.player_saves;
create trigger aiu_guard_module_tickets_r132 before insert or update on public.player_saves
  for each row execute function public.aiu_guard_module_tickets_r132();

-- 뽑기권 구매(특별 보급관): 1장 프리즘 30, 10장 프리즘 270
create or replace function public.aiu_module_ticket_buy_r132(p_count int,p_expected_version bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); s public.player_saves%rowtype; f public.player_saves%rowtype; price int; bal bigint; tk bigint;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if p_count not in (1,10) then raise exception 'Invalid ticket count'; end if;
  price:=case when p_count=1 then 30 else 270 end;
  select * into strict s from public.player_saves where user_id=uid for update;
  if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  bal:=public.aiu_r130_num(s.save_data#>'{progression,prisms}');
  if bal<price then raise exception 'Insufficient prisms'; end if;
  tk:=public.aiu_r130_num(s.save_data#>'{progression,moduleTickets}');
  if tk+p_count>9999 then raise exception 'Ticket limit'; end if;
  update public.player_saves set save_data=jsonb_set(jsonb_set(s.save_data,'{progression,prisms}',to_jsonb(bal-price),true),'{progression,moduleTickets}',to_jsonb(tk+p_count),true)
   where user_id=uid returning * into f;
  return jsonb_build_object('success',true,'tickets',tk+p_count,'spent',price,'save_data',f.save_data,'save_version',f.save_version);
end $$;

-- 뽑기권으로 모듈 보급: 뽑기권을 쓰고 같은 값의 프리즘을 잠깐 채운 뒤 기존 보급 함수를 그대로 부름(한 트랜잭션)
create or replace function public.aiu_module_ticket_gacha_r132(p_count int,p_expected_version bigint,p_revision bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); s public.player_saves%rowtype; f public.player_saves%rowtype; price int; tk bigint; r jsonb;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if p_count not in (1,10) then raise exception 'Invalid gacha count'; end if;
  price:=case when p_count=1 then 30 else 270 end;
  select * into strict s from public.player_saves where user_id=uid for update;
  if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  tk:=public.aiu_r130_num(s.save_data#>'{progression,moduleTickets}');
  if tk<p_count then raise exception 'Insufficient tickets'; end if;
  update public.player_saves set save_data=jsonb_set(jsonb_set(s.save_data,'{progression,moduleTickets}',to_jsonb(tk-p_count),true),
     '{progression,prisms}',to_jsonb(public.aiu_r130_num(s.save_data#>'{progression,prisms}')+price),true)
   where user_id=uid returning * into f;
  r:=public.aiu_module_v2_gacha(p_count,f.save_version,p_revision);
  return r||jsonb_build_object('spent',0,'tickets_spent',p_count,'tickets',tk-p_count);
end $$;

-- ── 쿠폰 ──
create table if not exists public.aiu_coupons(
  code text primary key check (code ~ '^[A-Z0-9]{4,16}$'),
  rewards jsonb not null,
  active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  max_redeems int,
  redeemed int not null default 0,
  created_at timestamptz not null default now());
create table if not exists public.aiu_coupon_redemptions(
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null references public.aiu_coupons(code),
  rewards jsonb not null,
  created_at timestamptz not null default now(),
  primary key(user_id,code));
create table if not exists public.aiu_coupon_fails(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now());
create index if not exists aiu_coupon_fails_user_at on public.aiu_coupon_fails(user_id,at);
alter table public.aiu_coupons enable row level security;
alter table public.aiu_coupon_redemptions enable row level security;
alter table public.aiu_coupon_fails enable row level security;
revoke all on public.aiu_coupons,public.aiu_coupon_redemptions,public.aiu_coupon_fails from anon,authenticated;
insert into public.aiu_coupons(code,rewards) values ('AIUBETA','{"credits":5000,"cores":30,"prisms":50,"moduleTickets":10}') on conflict (code) do nothing;

create or replace function public.aiu_coupon_redeem_r132(p_code text,p_expected_version bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); c public.aiu_coupons%rowtype; s public.player_saves%rowtype; f public.player_saves%rowtype; v_code text; d jsonb; k text; v bigint; path text[];
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if (select count(*) from public.aiu_coupon_fails where user_id=uid and at>now()-interval '1 hour')>=10 then raise exception 'Coupon try limit'; end if;
  v_code:=upper(btrim(coalesce(p_code,'')));
  select * into c from public.aiu_coupons where aiu_coupons.code=v_code for update;
  if not found or not c.active then insert into public.aiu_coupon_fails(user_id) values (uid); return jsonb_build_object('success',false,'reason','invalid'); end if;
  if now()<c.starts_at or (c.ends_at is not null and now()>c.ends_at) then return jsonb_build_object('success',false,'reason','expired'); end if;
  if c.max_redeems is not null and c.redeemed>=c.max_redeems then return jsonb_build_object('success',false,'reason','soldout'); end if;
  if exists(select 1 from public.aiu_coupon_redemptions r where r.user_id=uid and r.code=c.code) then return jsonb_build_object('success',false,'reason','used'); end if;
  select * into strict s from public.player_saves where user_id=uid for update;
  if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
  d:=s.save_data;
  for k,v in select key,(value#>>'{}')::bigint from jsonb_each(c.rewards) loop
    path:=case k when 'credits' then '{profile,credits}' when 'cores' then '{progression,cores}' when 'prisms' then '{progression,prisms}'
      when 'moduleTickets' then '{progression,moduleTickets}' when 'alloy' then '{progression,alloy}' when 'tacticalData' then '{progression,tacticalData}'
      when 'residualCore' then '{progression,residualCore}' else null end;
    if path is null or v<=0 then raise exception 'Coupon reward invalid'; end if;
    d:=jsonb_set(d,path,to_jsonb(public.aiu_r130_num(d#>path)+v),true);
  end loop;
  update public.player_saves set save_data=d where user_id=uid returning * into f;
  insert into public.aiu_coupon_redemptions(user_id,code,rewards) values (uid,c.code,c.rewards);
  update public.aiu_coupons set redeemed=redeemed+1 where aiu_coupons.code=c.code;
  return jsonb_build_object('success',true,'code',c.code,'rewards',c.rewards,'save_data',f.save_data,'save_version',f.save_version);
end $$;

create or replace function public.aiu_coupon_history_r132()
returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('code',code,'at',created_at) order by created_at desc),'[]'::jsonb)
  from (select code,created_at from public.aiu_coupon_redemptions where user_id=auth.uid() order by created_at desc limit 20) x
$$;

-- ── 고객센터 ──
create table if not exists public.aiu_support_tickets(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('bug','idea','account','payment','balance','etc')),
  body text not null check (char_length(body) between 5 and 1000),
  images text[] not null default '{}' check (cardinality(images)<=3),
  meta jsonb not null default '{}'::jsonb,
  status text not null default 'open' check (status in ('open','checking','answered','closed')),
  answer text,
  created_at timestamptz not null default now(),
  answered_at timestamptz);
create index if not exists aiu_support_tickets_user on public.aiu_support_tickets(user_id,created_at desc);
alter table public.aiu_support_tickets enable row level security;
revoke all on public.aiu_support_tickets from anon,authenticated;

create or replace function public.aiu_support_submit_r132(p_category text,p_body text,p_images text[],p_meta jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); nid bigint; im text;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if (select count(*) from public.aiu_support_tickets where user_id=uid and created_at>now()-interval '1 day')>=5 then raise exception 'Support daily limit'; end if;
  if p_images is not null then
    if cardinality(p_images)>3 then raise exception 'Too many images'; end if;
    foreach im in array p_images loop if im !~ ('^'||uid::text||'/[A-Za-z0-9_-]{1,40}\.(jpg|png|webp)$') then raise exception 'Invalid image path'; end if; end loop;
  end if;
  if p_meta is not null and (jsonb_typeof(p_meta)<>'object' or length(p_meta::text)>1000) then raise exception 'Invalid meta'; end if;
  insert into public.aiu_support_tickets(user_id,category,body,images,meta)
   values (uid,p_category,btrim(p_body),coalesce(p_images,'{}'),coalesce(p_meta,'{}'::jsonb)) returning id into nid;
  return jsonb_build_object('success',true,'id',nid);
end $$;

create or replace function public.aiu_support_list_r132()
returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'category',category,'body',body,'status',status,'answer',answer,'at',created_at,'answered_at',answered_at) order by created_at desc),'[]'::jsonb)
  from (select * from public.aiu_support_tickets where user_id=auth.uid() order by created_at desc limit 20) x
$$;

-- 스크린샷 보관함(비공개): 자기 폴더(uid/)에만 올리고 읽기
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('aiu-support','aiu-support',false,2097152,array['image/jpeg','image/png','image/webp'])
 on conflict (id) do update set public=false,file_size_limit=2097152,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists aiu_support_insert_own on storage.objects;
create policy aiu_support_insert_own on storage.objects for insert to authenticated
 with check (bucket_id='aiu-support' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists aiu_support_select_own on storage.objects;
create policy aiu_support_select_own on storage.objects for select to authenticated
 using (bucket_id='aiu-support' and (storage.foldername(name))[1]=auth.uid()::text);

revoke all on function public.aiu_module_ticket_buy_r132(int,bigint),public.aiu_module_ticket_gacha_r132(int,bigint,bigint),
  public.aiu_coupon_redeem_r132(text,bigint),public.aiu_coupon_history_r132(),public.aiu_support_submit_r132(text,text,text[],jsonb),public.aiu_support_list_r132() from public,anon;
grant execute on function public.aiu_module_ticket_buy_r132(int,bigint),public.aiu_module_ticket_gacha_r132(int,bigint,bigint),
  public.aiu_coupon_redeem_r132(text,bigint),public.aiu_coupon_history_r132(),public.aiu_support_submit_r132(text,text,text[],jsonb),public.aiu_support_list_r132() to authenticated;
