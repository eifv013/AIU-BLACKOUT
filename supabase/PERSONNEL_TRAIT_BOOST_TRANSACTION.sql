create or replace function public.aiu_personnel_trait_boost(p_version bigint,p_agent text,p_trait text,p_rate integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; j public.aiu_personnel_trait_research%rowtype; d jsonb; g jsonb; h jsonb; t timestamptz; f timestamptz; c integer; day_key text; n integer; v bigint;
begin
c:=public.aiu_personnel_boost_price(p_rate);
if u is null or p_version is null or p_version<0 or p_agent is null or p_trait is null or p_trait !~ '^[0-2]-[0-4]$' or c is null then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
select * into strict s from public.player_saves where user_id=u for update;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
t:=clock_timestamp(); d:=s.save_data; g:=d->'progression'; h:=coalesce(g->'development','{}'::jsonb);
select * into strict j from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
if j.boost_until>t then raise exception 'Boost already active'; end if;
f:=coalesce(public.aiu_personnel_boost_finish(j.completes_at,j.boost_updated,j.boost_until,t,j.boost_rate),j.completes_at);
if f<=t then raise exception 'Already complete'; end if;
day_key:=(t at time zone 'Asia/Seoul')::date::text;
if h->>'day' is distinct from day_key then h:=h||jsonb_build_object('day',day_key,'accelerations',0,'boostHours',0); end if;
n:=coalesce((h->>'boostHours')::int,0);
if n not between 0 and 5 or coalesce((g->>'prisms')::bigint,0)<c then raise exception 'Boost unavailable'; end if;
g:=jsonb_set(g,'{prisms}',to_jsonb((g->>'prisms')::bigint-c));
g:=jsonb_set(g,'{development}',h||jsonb_build_object('boostHours',n+1));
d:=jsonb_set(d,'{progression}',g);
update public.aiu_personnel_trait_research set completes_at=f,boost_rate=p_rate,boost_updated=t,boost_until=t+interval '1 hour' where user_id=u and agent_id=p_agent and trait_id=p_trait;
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
return jsonb_build_object('save_data',d,'save_version',v,'boost_rate',p_rate,'boost_until',t+interval '1 hour');
end $$;
revoke all on function public.aiu_personnel_trait_boost(bigint,text,text,integer) from public,anon,authenticated;