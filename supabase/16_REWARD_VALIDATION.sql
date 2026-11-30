-- 16: server-side mission claim receipts, canonical save transaction.
-- Existing claims preserved; eligibility counters remain client-reported until run authority migration.
begin;
create table if not exists public.aiu_reward_receipts (
 user_id uuid not null references auth.users(id) on delete cascade,
 category text not null check(category in ('daily','weekly','achievement')),
 period_key text not null,
 reward_id text not null,
 credits integer not null check(credits>=0),
 claimed_at timestamptz not null default clock_timestamp(),
 primary key(user_id,category,period_key,reward_id)
);
alter table public.aiu_reward_receipts enable row level security;
revoke all on public.aiu_reward_receipts from public,anon,authenticated;
create or replace function public.aiu_claim_mission(p_category text,p_reward text,p_period text,p_expected_version bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; d jsonb; g jsonb; state jsonb; claims jsonb; k text; goal integer; reward integer; v bigint; day date:=(clock_timestamp() at time zone 'Asia/Seoul')::date; duplicate boolean:=false;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_category is null or p_category not in ('daily','weekly','achievement') or p_reward is null then raise exception 'Invalid reward'; end if;
 k:=case p_category when 'daily' then day::text when 'weekly' then (day-(extract(isodow from day)::integer-1))::text else 'lifetime' end;
 if p_period is distinct from k then raise exception 'Reward period changed'; end if;
 if p_category='achievement' then
 select x.g,x.r into goal,reward from (values ('kills',500,100),('bosses',5,150),('evolutions',3,120),('awakenings',1,200)) x(id,g,r) where x.id=p_reward;
 else
 select x.g,x.r into goal,reward from (values ('kills',300,50),('seconds',900,75),('bosses',2,100),('evolutions',1,80),('clears',1,100)) x(id,g,r) where x.id=p_reward;
 if p_category='weekly' then goal:=goal*4;reward:=reward*4;end if;
 end if;
 if goal is null then raise exception 'Unknown reward';end if;
 select * into strict s from public.player_saves where user_id=u for update;
 d:=s.save_data;g:=d->'progression';v:=s.save_version;
 if exists(select 1 from public.aiu_reward_receipts where user_id=u and category=p_category and period_key=k and reward_id=p_reward) then
 return jsonb_build_object('save_data',d,'save_version',v,'duplicate',true,'credits',0);
 end if;
 if v is distinct from p_expected_version then raise exception 'Save version conflict';end if;
 state:=case when p_category='achievement' then g else g->p_category end;
 if p_category<>'achievement' and state->>'id' is distinct from k then raise exception 'Mission period not synchronized';end if;
 claims:=coalesce(state->'claims','{}'::jsonb);
 if claims->p_reward='true'::jsonb then
 insert into public.aiu_reward_receipts(user_id,category,period_key,reward_id,credits) values(u,p_category,k,p_reward,0) on conflict do nothing;
 return jsonb_build_object('save_data',d,'save_version',v,'duplicate',true,'credits',0);
 end if;
 if coalesce((state->>p_reward)::numeric,0)<goal then raise exception 'Goal not met';end if;
 insert into public.aiu_reward_receipts(user_id,category,period_key,reward_id,credits) values(u,p_category,k,p_reward,reward);
 claims:=claims||jsonb_build_object(p_reward,true);
 if p_category='achievement' then g:=jsonb_set(g,'{claims}',claims);else g:=jsonb_set(g,array[p_category,'claims'],claims);end if;
 d:=jsonb_set(d,'{progression}',g);
 d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint+reward));
 update public.player_saves set save_data=d where user_id=u returning save_version into v;
 return jsonb_build_object('save_data',d,'save_version',v,'duplicate',false,'credits',reward);
end $$;
revoke all on function public.aiu_claim_mission(text,text,text,bigint) from public,anon,authenticated;
grant execute on function public.aiu_claim_mission(text,text,text,bigint) to authenticated;
commit;
select to_regclass('public.aiu_reward_receipts') is not null as receipts_created,
has_function_privilege('authenticated','public.aiu_claim_mission(text,text,text,bigint)','EXECUTE') as rpc_enabled,
not has_table_privilege('authenticated','public.aiu_reward_receipts','INSERT') as direct_insert_blocked;
