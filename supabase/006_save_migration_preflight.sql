-- 06: Read-only migration readiness report and protected snapshot.
-- Does not activate server research or alter player_saves.
begin;
create table if not exists public.aiu_save_migration_backup (
 user_id uuid not null,
 save_version bigint not null,
 save_data jsonb not null,
 game_version text not null,
 original_updated_at timestamptz not null,
 captured_at timestamptz not null default now(),
 primary key(user_id,save_version)
);
alter table public.aiu_save_migration_backup enable row level security;
revoke all on public.aiu_save_migration_backup from public,anon,authenticated;
insert into public.aiu_save_migration_backup(user_id,save_version,save_data,game_version,original_updated_at)
select user_id,save_version,save_data,game_version,updated_at from public.player_saves
on conflict(user_id,save_version) do nothing;
commit;

-- Aggregate only: no email, UID or wallet values exposed in report.
with src as (
 select save_data->'profile' as p,save_data->'progression' as g
 from public.player_saves
), inspected as (
 select *,
 case when jsonb_typeof(g->'researchJobs')='array' then g->'researchJobs' else '[]'::jsonb end as jobs,
 case when jsonb_typeof(g->'labSlots')='number' and (g->>'labSlots') ~ '^[1-5]$' then (g->>'labSlots')::integer else 0 end as slots
 from src
), checks as (
 select *,
 (jsonb_typeof(p)='object' and jsonb_typeof(g)='object'
 and jsonb_typeof(g->'researchJobs')='array' and slots between 1 and 5
 and not exists(select 1 from (values(p->'credits'),(g->'cores'),(g->'prisms')) v(n)
 where jsonb_typeof(n) is distinct from 'number' or coalesce(n::text,'') !~ '^[0-9]+$')
 and not exists(select 1 from public.aiu_research_catalog c
 where coalesce(case when c.id in ('damage','health','speed') then p->>c.id else g->>c.id end,'0') !~ '^[0-9]+$'
 or case when coalesce(case when c.id in ('damage','health','speed') then p->>c.id else g->>c.id end,'0') ~ '^[0-9]+$'
 then coalesce(case when c.id in ('damage','health','speed') then p->>c.id else g->>c.id end,'0')::numeric>c.max_level else true end)
 ) is true as valid_shape
 from inspected
)
select count(*) as total_accounts,
 (select count(*) from public.player_saves s where exists(select 1 from public.aiu_save_migration_backup b where b.user_id=s.user_id and b.save_version=s.save_version)) as backed_up_current_versions,
 count(*) filter(where not valid_shape) as accounts_needing_review,
 count(*) filter(where jsonb_array_length(jobs)>0) as accounts_with_active_research,
 count(*) filter(where slots>1) as accounts_with_expanded_slots,
 coalesce(sum(jsonb_array_length(jobs)),0) as active_research_count,
 count(*) filter(where jsonb_array_length(jobs)>slots or exists(
 select 1 from jsonb_array_elements(jobs) j
 where jsonb_typeof(j) is distinct from 'object'
 or not exists(select 1 from public.aiu_research_catalog c where c.id=j->>'id')
 or coalesce(j->>'slot','') !~ '^[0-4]$'
 or case when coalesce(j->>'slot','') ~ '^[0-4]$' then (j->>'slot')::integer>=slots else true end
 or coalesce(j->>'remaining','') !~ '^[0-9]+(\\.[0-9]+)?$'
 or coalesce(j->>'updated','') !~ '^[0-9]+(\\.[0-9]+)?$'
 or coalesce(j->>'total','') !~ '^[0-9]+(\\.[0-9]+)?$'
 ) or (select count(distinct j->>'id') from jsonb_array_elements(jobs) j)<>jsonb_array_length(jobs)
 or (select count(distinct j->>'slot') from jsonb_array_elements(jobs) j)<>jsonb_array_length(jobs)
 ) as accounts_with_jobs_needing_review
from checks;
