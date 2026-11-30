-- 10: atomic research RPC using player_saves as the single canonical wallet.
-- Research fields become server-owned on first successful RPC.
-- Wallet/reward amounts are still client-controlled outside research; not payment-ready.
begin;
create table if not exists public.aiu_research_activation (
 user_id uuid primary key references auth.users(id) on delete cascade,
 activated_at timestamptz not null default now()
);
alter table public.aiu_research_activation enable row level security;
revoke all on public.aiu_research_activation from public,anon,authenticated;

create or replace function public.aiu_guard_research_fields()
returns trigger language plpgsql security invoker set search_path='' as $$
declare k text; protected boolean;
begin
 -- The RPC and administrator use the table owner's privileges.
 if current_user not in ('authenticated','anon') then return new; end if;
 -- The activation marker is kept on the canonical save itself.
 if coalesce(old.save_data->>'researchServer','') <> '1' then
   if new.save_data ? 'researchServer' then raise exception 'Server marker cannot be set by client'; end if;
   return new;
 end if;
 if new.save_data->'researchServer' is distinct from old.save_data->'researchServer' then raise exception 'Server marker protected'; end if;
 foreach k in array array['damage','health','speed'] loop
   if new.save_data->'profile'->k is distinct from old.save_data->'profile'->k then raise exception 'Research field protected: %',k; end if;
 end loop;
 foreach k in array array['coolBoost','rangeBoost','armor','xpBoost','creditsBoost','magnet','recovery','coreBoost','enemyBoost','eliteBoost','bossDamage','eliteDamage','startingXp','labSpeed','labSlots','researchJobs','labDaily','labBoost'] loop
   if new.save_data->'progression'->k is distinct from old.save_data->'progression'->k then raise exception 'Research field protected: %',k; end if;
 end loop;
 return new;
end $$;
drop trigger if exists aiu_guard_research on public.player_saves;
create trigger aiu_guard_research before update on public.player_saves for each row execute function public.aiu_guard_research_fields();

create or replace function public.aiu_research_action(
 expected_version bigint, action text default 'status', research_id text default null,
 target_slot integer default null, boost_rate integer default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); saved public.player_saves%rowtype;
 d jsonb; p jsonb; g jsonb; levels jsonb; jobs jsonb; j jsonb; result jsonb;
 today date:=(now() at time zone 'Asia/Seoul')::date;
 c public.aiu_research_catalog%rowtype; n integer; lv integer;
 sectors integer[]; next_version bigint;
begin
 if u is null then raise exception 'Authentication required'; end if;
 select * into strict saved from public.player_saves where user_id=u for update;
 if saved.save_version is distinct from expected_version then raise exception 'Save version conflict'; end if;
 d:=saved.save_data;p:=d->'profile';g:=d->'progression';
 if jsonb_typeof(p) is distinct from 'object' or jsonb_typeof(g) is distinct from 'object' or jsonb_typeof(g->'researchJobs') is distinct from 'array' then raise exception 'Invalid save'; end if;
 if coalesce(d->>'researchServer','')<>'1' and jsonb_array_length(g->'researchJobs')<>0 then raise exception 'Finish existing research before server migration'; end if;
 levels:='{}';jobs:='[]';
 for c in select * from public.aiu_research_catalog loop
   lv:=coalesce((case when c.id in ('damage','health','speed') then p->>c.id else g->>c.id end)::integer,0);
   if lv not between 0 and c.max_level then raise exception 'Invalid research level'; end if;
   levels:=jsonb_set(levels,array[c.id],to_jsonb(lv));
 end loop;
 for j in select value from jsonb_array_elements(g->'researchJobs') loop
   jobs:=jobs||jsonb_build_array(jsonb_build_object('id',j->>'id','slot',(j->>'slot')::integer,'level',(j->>'level')::integer,'total',(j->>'total')::bigint,'remaining',(j->>'remaining')::bigint,'updated',(j->>'updated')::bigint,'rate',coalesce((j->'boost'->>'rate')::integer,1),'until',coalesce((j->'boost'->>'until')::bigint,0)));
 end loop;
 sectors:=array(select i from generate_series(0,4) i where coalesce((g->>'sectorUnlocked')::integer,0)>i or (i=0 and coalesce((g->>'sector0')::integer,0)>0) or exists(select 1 from jsonb_each(coalesce(g->'agentClears','{}')) a where a.value->(i::text||':0')='true'::jsonb or a.value->(i::text||':1')='true'::jsonb or a.value->(i::text||':2')='true'::jsonb) or exists(select 1 from jsonb_array_elements(coalesce(g->'records','[]')) r where r->'win'='true'::jsonb and r->>'stage'=(array['격리 구역','폐쇄 항만','심연 도심','붕괴 지하철','Ω 격리 시설'])[i+1]));
 insert into public.aiu_research_live(user_id,credits,cores,prisms,slots,levels,jobs,day,credit_uses,boost_hours,source_version,source_updated_at,cleared_sectors)
 values(u,(p->>'credits')::bigint,(g->>'cores')::bigint,(g->>'prisms')::bigint,(g->>'labSlots')::integer,levels,jobs,today,
 case when g->'labDaily'->>'day'=today::text then coalesce((g->'labDaily'->>'creditUses')::integer,0) else 0 end,
 case when g->'labDaily'->>'day'=today::text then coalesce((g->'labDaily'->>'boostHours')::integer,0) else 0 end,
 saved.save_version,saved.updated_at,sectors)
 on conflict(user_id) do update set credits=excluded.credits,cores=excluded.cores,prisms=excluded.prisms,slots=excluded.slots,levels=excluded.levels,jobs=excluded.jobs,day=excluded.day,credit_uses=excluded.credit_uses,boost_hours=excluded.boost_hours,source_version=excluded.source_version,source_updated_at=excluded.source_updated_at,cleared_sectors=excluded.cleared_sectors;
 result:=public.aiu_research_live_preview_action(action,research_id,target_slot,boost_rate);
 p:=jsonb_set(p,'{credits}',result->'credits');
 for c in select * from public.aiu_research_catalog loop
   if c.id in ('damage','health','speed') then p:=jsonb_set(p,array[c.id],result->'levels'->c.id);
   else g:=jsonb_set(g,array[c.id],result->'levels'->c.id); end if;
 end loop;
 jobs:='[]';
 for j in select value from jsonb_array_elements(result->'jobs') loop
   jobs:=jobs||jsonb_build_array((j-'rate'-'until')||jsonb_build_object('start',(j->>'updated')::bigint,'end',(j->>'updated')::bigint+(j->>'remaining')::bigint,'boost',jsonb_build_object('rate',j->'rate','until',j->'until')));
 end loop;
 g:=g||jsonb_build_object('cores',result->'cores','prisms',result->'prisms','labSlots',result->'slots','researchJobs',jobs,'labDaily',jsonb_build_object('day',result->'day','creditUses',result->'credit_uses','boostHours',result->'boost_hours'),'labBoost',jsonb_build_object('rate',1,'until',0));
 d:=d||jsonb_build_object('profile',p,'progression',g,'researchServer',1);
 insert into public.aiu_save_migration_backup(user_id,save_version,save_data,game_version,original_updated_at)
 select u,saved.save_version,saved.save_data,saved.game_version,saved.updated_at
 where coalesce(saved.save_data->>'researchServer','')<>'1' on conflict do nothing;
 update public.player_saves set save_data=d,game_version='3.4.3.1' where user_id=u returning save_version into next_version;
 insert into public.aiu_research_activation(user_id) values(u) on conflict do nothing;
 return jsonb_build_object('save_data',d,'save_version',next_version);
end $$;
revoke all on function public.aiu_research_action(bigint,text,text,integer,integer) from public,anon,authenticated;
-- Keep RPC administrator-only until compatible client is deployed.
commit;
select to_regprocedure('public.aiu_research_action(bigint,text,text,integer,integer)') is not null as function_created,
not has_function_privilege('authenticated','public.aiu_research_action(bigint,text,text,integer,integer)','EXECUTE') as client_access_blocked;
