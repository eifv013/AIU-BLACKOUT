create or replace function public.aiu_personnel_trait_accelerate(p_version bigint,p_agent text,p_trait text,p_method text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; j public.aiu_personnel_trait_research%rowtype; d jsonb; g jsonb; h jsonb; tickets jsonb; t timestamptz; f timestamptz; day_key text; n integer; c integer:=0; delta interval; balance bigint; v bigint;
begin
if u is null or p_version is null or p_version<0 or p_agent is null or p_trait is null or p_trait !~ '^[0-2]-[0-4]$' or p_method is null or p_method not in ('credit','1','3','8','24') then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
select * into strict s from public.player_saves where user_id=u for update;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
t:=clock_timestamp(); d:=s.save_data; g:=d->'progression'; h:=coalesce(g->'development','{}'::jsonb);
select * into strict j from public.aiu_personnel_trait_research where user_id=u and agent_id=p_agent and trait_id=p_trait;
f:=coalesce(public.aiu_personnel_boost_finish(j.completes_at,j.boost_updated,j.boost_until,t,j.boost_rate),j.completes_at);
if f<=t then raise exception 'Already complete'; end if;
day_key:=(t at time zone 'Asia/Seoul')::date::text;
if h->>'day' is distinct from day_key then h:=h||jsonb_build_object('day',day_key,'accelerations',0,'boostHours',0); end if;
if p_method='credit' then
n:=coalesce((h->>'accelerations')::int,0);
if n not between 0 and 2 then raise exception 'Daily limit'; end if;
c:=(array[200,400,800])[n+1];
if coalesce((d->'profile'->>'credits')::bigint,0)<c then raise exception 'Insufficient credits'; end if;
d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-c));
h:=h||jsonb_build_object('accelerations',n+1); delta:=interval '10 minutes';
else
tickets:=coalesce(h->'tickets','{}'::jsonb); balance:=coalesce((tickets->>p_method)::bigint,0);
if balance<1 then raise exception 'No ticket'; end if;
h:=h||jsonb_build_object('tickets',tickets||jsonb_build_object(p_method,balance-1)); delta:=make_interval(hours=>p_method::integer);
end if;
f:=greatest(t,j.started_at+interval '1 microsecond',f-delta);
update public.aiu_personnel_trait_research set completes_at=f,boost_rate=case when j.boost_until>t and f>t then j.boost_rate end,boost_updated=case when j.boost_until>t and f>t then t end,boost_until=case when j.boost_until>t and f>t then j.boost_until end where user_id=u and agent_id=p_agent and trait_id=p_trait;
g:=jsonb_set(g,'{development}',h); d:=jsonb_set(d,'{progression}',g);
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
return jsonb_build_object('save_data',d,'save_version',v,'completes_at',f);
end $$;
revoke all on function public.aiu_personnel_trait_accelerate(bigint,text,text,text) from public,anon,authenticated;