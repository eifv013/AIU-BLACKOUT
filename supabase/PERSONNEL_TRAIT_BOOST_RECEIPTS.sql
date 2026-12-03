create table public.aiu_personnel_trait_boost_receipts (
user_id uuid not null references auth.users(id) on delete cascade,
request_id uuid not null,
agent_id text not null check(length(agent_id) between 1 and 80),
trait_id text not null check(trait_id ~ '^[0-2]-[0-4]$'),
rate integer not null check(rate in (2,3,5)),
cost integer not null check((rate=2 and cost=20) or (rate=3 and cost=50) or (rate=5 and cost=100)),
old_version bigint not null check(old_version>=0),
new_version bigint not null check(new_version=old_version+1),
boost_until timestamptz not null,
created_at timestamptz not null default now(),
primary key(user_id,request_id)
);
alter table public.aiu_personnel_trait_boost_receipts enable row level security;
revoke all on public.aiu_personnel_trait_boost_receipts from public,anon,authenticated;
create function public.aiu_personnel_trait_boost(p_request uuid,p_version bigint,p_agent text,p_trait text,p_rate integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; r public.aiu_personnel_trait_boost_receipts%rowtype; result jsonb;
begin
if u is null or p_request is null or p_version is null or p_version<0 then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
select * into strict s from public.player_saves where user_id=u for update;
select * into r from public.aiu_personnel_trait_boost_receipts where user_id=u and request_id=p_request;
if found then
if r.old_version is distinct from p_version or r.agent_id is distinct from p_agent or r.trait_id is distinct from p_trait or r.rate is distinct from p_rate then raise exception 'Request mismatch'; end if;
return jsonb_build_object('save_data',s.save_data,'save_version',s.save_version,'boost_rate',r.rate,'boost_until',r.boost_until,'duplicate',true);
end if;
result:=public.aiu_personnel_trait_boost(p_version,p_agent,p_trait,p_rate);
insert into public.aiu_personnel_trait_boost_receipts(user_id,request_id,agent_id,trait_id,rate,cost,old_version,new_version,boost_until) values(u,p_request,p_agent,p_trait,p_rate,public.aiu_personnel_boost_price(p_rate),p_version,(result->>'save_version')::bigint,(result->>'boost_until')::timestamptz);
return result||jsonb_build_object('duplicate',false);
end $$;
revoke all on function public.aiu_personnel_trait_boost(uuid,bigint,text,text,integer) from public,anon,authenticated;