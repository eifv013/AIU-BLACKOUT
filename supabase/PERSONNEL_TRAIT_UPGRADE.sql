create or replace function public.aiu_personnel_trait_upgrade(p_version bigint,p_action text,p_agent text,p_trait text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; d jsonb; g jsonb; j public.aiu_personnel_trait_research%rowtype; lv int; tier int; terms jsonb; cr bigint; td bigint; v bigint; t timestamptz:=clock_timestamp();
begin
if u is null or p_version is null or p_action is null or p_action not in ('start','claim') or p_agent is null or p_trait is null or p_trait !~ '^[0-2]-[0-4]$' then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
select * into strict s from public.player_saves where user_id=u for update;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
d:=s.save_data; g:=d->'progression';
if not coalesce(g->'owned' ? p_agent,false) or not coalesce(g->'personnelTrees'->p_agent->'unlocked' ? p_trait,false) then raise exception 'Trait not unlocked'; end if;
select level into lv from public.aiu_personnel_trait_levels where user_id=u and agent_id=p_agent and trait_id=p_trait;
lv:=coalesce(lv,0);
if lv>=3 then raise exception 'Trait max'; end if;
select * into j from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
if p_action='start' then
if j.user_id is not null then raise exception 'Research already active'; end if;
tier:=split_part(p_trait,'-',2)::int+1;
terms:=public.aiu_personnel_upgrade_cost(tier,lv+1);
cr:=(terms->>'credits')::bigint; td:=(terms->>'tacticalData')::bigint;
if coalesce((d->'profile'->>'credits')::bigint,0)<cr or coalesce((g->>'tacticalData')::bigint,0)<td then raise exception 'Insufficient materials'; end if;
d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-cr));
g:=jsonb_set(g,'{tacticalData}',to_jsonb((g->>'tacticalData')::bigint-td));
d:=jsonb_set(d,'{progression}',g);
insert into public.aiu_personnel_trait_research(user_id,agent_id,trait_id,target_level,started_at,completes_at) values(u,p_agent,p_trait,lv+1,t,t+make_interval(mins=>public.aiu_personnel_upgrade_duration(tier,lv+1)));
else
if j.user_id is null or j.target_level<>lv+1 or j.completes_at>t then raise exception 'Research not complete'; end if;
insert into public.aiu_personnel_trait_levels(user_id,agent_id,trait_id,level) values(u,p_agent,p_trait,lv+1) on conflict(user_id,agent_id,trait_id) do update set level=excluded.level;
delete from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
end if;
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
return jsonb_build_object('save_data',d,'save_version',v,'level',case when p_action='claim' then lv+1 else lv end);
end $$;
revoke all on function public.aiu_personnel_trait_upgrade(bigint,text,text,text) from public,anon,authenticated;