-- r139 (2026-12-17, TEST): 업적 12종(융합, 각성, 유물, 유물 시너지 발견, 최고 콤보)이 서버에서 0으로 고정돼
-- '서버 기록 연동 준비 중 / 수령 준비 중'으로 나오던 문제. 작전 보고가 끝난 뒤 발견 목록과 최고 콤보를 받아 기록한다.
create table if not exists public.aiu_honor_discoveries_r139(
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('fusion','awake','artifact','synergy')),
  item_id text not null check (item_id ~ '^[A-Za-z0-9_:]{2,32}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id));
create table if not exists public.aiu_honor_combo_r139(
  user_id uuid primary key references auth.users(id) on delete cascade,
  best integer not null default 0 check (best >= 0),
  updated_at timestamptz not null default now());
create table if not exists public.aiu_honor_discovery_receipts_r139(
  run_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now());
alter table public.aiu_honor_discoveries_r139 enable row level security;
alter table public.aiu_honor_combo_r139 enable row level security;
alter table public.aiu_honor_discovery_receipts_r139 enable row level security;
revoke all on public.aiu_honor_discoveries_r139, public.aiu_honor_combo_r139, public.aiu_honor_discovery_receipts_r139 from public, anon, authenticated;

-- 기존 계산 함수는 이름만 바꿔 그대로 두고, 같은 이름의 얇은 함수가 발견 수와 콤보를 덧씌운다.
do $$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                 where n.nspname = 'public' and p.proname = 'aiu_calculate_honor_metrics_base_r139') then
    alter function public.aiu_calculate_honor_metrics(jsonb) rename to aiu_calculate_honor_metrics_base_r139;
  end if;
end $$;

create or replace function public.aiu_calculate_honor_metrics(p_save jsonb)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  base jsonb := public.aiu_calculate_honor_metrics_base_r139(p_save);
  u uuid := auth.uid();
begin
  if u is null then return base; end if;
  return base || jsonb_build_object(
    'fusion',   (select count(*) from public.aiu_honor_discoveries_r139 where user_id = u and kind = 'fusion'),
    'awake',    (select count(*) from public.aiu_honor_discoveries_r139 where user_id = u and kind = 'awake'),
    'artifact', (select count(*) from public.aiu_honor_discoveries_r139 where user_id = u and kind = 'artifact'),
    'synergy',  (select count(*) from public.aiu_honor_discoveries_r139 where user_id = u and kind = 'synergy'),
    'combo',    coalesce((select best from public.aiu_honor_combo_r139 where user_id = u), 0));
end $$;
revoke all on function public.aiu_calculate_honor_metrics(jsonb) from public, anon, authenticated;

create or replace function public.aiu_honor_discover_r139(p_run uuid, p_stats jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  r public.aiu_run_audit%rowtype;
  k text; ids jsonb; lim integer; pat text; cap integer; n integer; combo integer := 0;
begin
  if u is null or p_run is null or jsonb_typeof(p_stats) is distinct from 'object' then
    raise exception 'Invalid discovery request';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text, 439));
  select * into r from public.aiu_run_audit where run_id = p_run and user_id = u;
  if not found or r.status is distinct from 'reported' or r.finished_at is null
     or cardinality(r.flags) is distinct from 0 then
    raise exception 'Run not reported';
  end if;
  insert into public.aiu_honor_discovery_receipts_r139(run_id, user_id) values (p_run, u) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('applied', true, 'duplicate', true); end if;
  foreach k in array array['fusion','awake','artifact','synergy'] loop
    ids := coalesce(p_stats->k, '[]'::jsonb);
    lim := case k when 'fusion' then 6 when 'awake' then 6 when 'artifact' then 80 else 20 end;
    cap := case k when 'fusion' then 123 when 'awake' then 82 when 'artifact' then 80 else 20 end;
    pat := case k when 'artifact' then '^[a-z]{2,10}[1-4]$' when 'synergy' then '^[a-z]{2,10}:[a-z]{2,10}$' else '^[A-Za-z0-9_]{2,24}$' end;
    if jsonb_typeof(ids) is distinct from 'array' or jsonb_array_length(ids) > lim
       or exists (select 1 from jsonb_array_elements(ids) x
                  where jsonb_typeof(x) is distinct from 'string' or (x #>> '{}') !~ pat) then
      raise exception 'Invalid discovery list';
    end if;
    insert into public.aiu_honor_discoveries_r139(user_id, kind, item_id)
      select u, k, x #>> '{}' from jsonb_array_elements(ids) x on conflict do nothing;
    if (select count(*) from public.aiu_honor_discoveries_r139 where user_id = u and kind = k) > cap then
      raise exception 'Discovery count over catalog';
    end if;
  end loop;
  if jsonb_typeof(p_stats->'combo') = 'number' then
    combo := greatest(0, least(floor((p_stats->>'combo')::numeric)::integer,
                               coalesce(floor((r.report->>'kills')::numeric)::integer, 0)));
  end if;
  insert into public.aiu_honor_combo_r139(user_id, best) values (u, combo)
    on conflict (user_id) do update set best = greatest(public.aiu_honor_combo_r139.best, excluded.best), updated_at = now();
  return jsonb_build_object('applied', true, 'duplicate', false);
end $$;
revoke all on function public.aiu_honor_discover_r139(uuid, jsonb) from public, anon;
grant execute on function public.aiu_honor_discover_r139(uuid, jsonb) to authenticated;

update public.aiu_honor_metric_policy set claim_enabled = true
 where metric_key in ('fusion','awake','artifact','synergy','combo') and not claim_enabled;
