-- 07: Stage live research migration; does not switch live game writes.
begin;
create table if not exists public.aiu_research_live (
 like public.aiu_research_pilot including all,
 source_version bigint not null,
 source_updated_at timestamptz not null,
 staged_at timestamptz not null default now(),
 cleared_sectors integer[] not null default '{}',
 foreign key(user_id) references auth.users(id) on delete cascade
);
alter table public.aiu_research_live enable row level security;
revoke all on public.aiu_research_live from public,anon,authenticated;
-- Freeze existing saves during the snapshot transaction, not after it.
lock table public.player_saves in share mode;
-- This migration deliberately stops if any research started after preflight.
do $$
begin
 if exists(select 1 from public.player_saves where
 jsonb_typeof(save_data->'progression'->'researchJobs') is distinct from 'array'
 or case when jsonb_typeof(save_data->'progression'->'researchJobs')='array'
 then jsonb_array_length(save_data->'progression'->'researchJobs')<>0 else true end)
 then raise exception 'Active or invalid research found; migration stopped safely'; end if;
end $$;
insert into public.aiu_save_migration_backup(user_id,save_version,save_data,game_version,original_updated_at)
select user_id,save_version,save_data,game_version,updated_at from public.player_saves
on conflict(user_id,save_version) do nothing;
with src as (
 select user_id,save_version,updated_at,save_data->'profile' p,save_data->'progression' g
 from public.player_saves
)
insert into public.aiu_research_live(user_id,credits,cores,prisms,slots,levels,jobs,day,credit_uses,boost_hours,source_version,source_updated_at,cleared_sectors)
select user_id,(p->>'credits')::bigint,(g->>'cores')::bigint,(g->>'prisms')::bigint,(g->>'labSlots')::integer,
 (select jsonb_object_agg(c.id,coalesce((case when c.id in ('damage','health','speed') then p->>c.id else g->>c.id end)::integer,0))
 from public.aiu_research_catalog c),
 '[]'::jsonb,(now() at time zone 'Asia/Seoul')::date,
 case when g->'labDaily'->>'day'=(now() at time zone 'Asia/Seoul')::date::text then coalesce((g->'labDaily'->>'creditUses')::integer,0) else 0 end,
 case when g->'labDaily'->>'day'=(now() at time zone 'Asia/Seoul')::date::text then coalesce((g->'labDaily'->>'boostHours')::integer,0) else 0 end,
 save_version,updated_at,
 array(select n from generate_series(0,4) n where coalesce((g->>'sectorUnlocked')::integer,0)>n
 or (n=0 and coalesce((g->>'sector0')::integer,0)>0)
 or exists(select 1 from jsonb_each(coalesce(g->'agentClears','{}'::jsonb)) a where
 a.value->(n::text||':0')='true'::jsonb or a.value->(n::text||':1')='true'::jsonb or a.value->(n::text||':2')='true'::jsonb)
 or exists(select 1 from jsonb_array_elements(coalesce(g->'records','[]'::jsonb)) r where r->'win'='true'::jsonb and r->>'stage'=(array['격리 구역','폐쇄 항만','심연 도심','붕괴 지하철','Ω 격리 시설'])[n+1]))
from src
on conflict(user_id) do nothing;
-- Abort on out-of-range levels, never silently clamp legacy progress.
do $$
begin
 if exists(select 1 from public.aiu_research_live l cross join public.aiu_research_catalog c
 where (l.levels->>c.id)::integer not between 0 and c.max_level)
 then raise exception 'Research level outside allowed range'; end if;
end $$;
commit;
select count(*) as total_accounts,
 count(l.user_id) as staged_accounts,
 count(*) filter(where l.source_version=s.save_version) as matching_versions,
 count(*) filter(where l.user_id is not null and l.source_version<>s.save_version) as changed_since_staging
from public.player_saves s left join public.aiu_research_live l on l.user_id=s.user_id;
