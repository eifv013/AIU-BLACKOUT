CREATE OR REPLACE FUNCTION public.aiu_personnel_slot_action(p_request uuid, p_version bigint, p_action text, p_slot integer, p_agent text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; r public.aiu_personnel_slot_receipts%rowtype; j public.aiu_personnel_slot_research%rowtype; c int; terms jsonb; d jsonb; g jsonb; cr bigint; td bigint; pr bigint; v bigint; t timestamptz:=clock_timestamp();
begin
if u is null or p_request is null or p_version is null or p_version<0 or p_action is null or p_action not in ('start','claim','purchase') or p_slot is null or p_slot not between 3 and 5 then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
if not public.aiu_combat_server_enabled() then raise exception 'Combat server not activated'; end if;
perform public.aiu_require_live_content('development');
select * into strict s from public.player_saves where user_id=u for update;
select * into r from public.aiu_personnel_slot_receipts where user_id=u and request_id=p_request;
if found then
if r.action is distinct from p_action or r.target_slot is distinct from p_slot or r.old_save_version is distinct from p_version then raise exception 'Request mismatch'; end if;
return jsonb_build_object('success',true,'duplicate',true,'save_data',s.save_data,'save_version',s.save_version,'status',public.aiu_personnel_slot_status());
end if;
if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
select capacity into c from public.aiu_personnel_slot_capacity where user_id=u;
if p_slot<>coalesce(c,2)+1 then raise exception 'Slot unavailable'; end if;
select * into j from public.aiu_personnel_slot_research where user_id=u;
terms:=public.aiu_personnel_slot_terms(p_slot); d:=s.save_data; g:=d->'progression';
if p_action='claim' then
if j.user_id is null or j.target_slot<>p_slot or j.completes_at>t then raise exception 'Research not complete'; end if;
delete from public.aiu_personnel_slot_research where user_id=u;
else
if j.user_id is not null then raise exception 'Research already active'; end if;
if not coalesce(g->'owned' ? p_agent,false) then raise exception 'Agent not owned'; end if;
-- Existing mastery XP thresholds for levels 10,20,30 must be verified before enabling purchases.

if coalesce((g->'mastery'->>p_agent)::bigint,0)<(array[2500,10000,26000])[p_slot-2] then raise exception 'Mastery required'; end if;
if p_action='start' then
cr:=(terms->>'credits')::bigint; td:=(terms->>'tacticalData')::bigint;
if coalesce((d->'profile'->>'credits')::bigint,0)<cr or coalesce((g->>'tacticalData')::bigint,0)<td then raise exception 'Insufficient materials'; end if;
d:=jsonb_set(d,'{profile,credits}',to_jsonb((d->'profile'->>'credits')::bigint-cr));
g:=jsonb_set(g,'{tacticalData}',to_jsonb((g->>'tacticalData')::bigint-td));
insert into public.aiu_personnel_slot_research(user_id,target_slot,started_at,completes_at) values(u,p_slot,t,t+make_interval(mins=>(terms->>'minutes')::int));
else
pr:=(terms->>'prisms')::bigint;
if coalesce((g->>'prisms')::bigint,0)<pr then raise exception 'Insufficient prisms'; end if;
g:=jsonb_set(g,'{prisms}',to_jsonb((g->>'prisms')::bigint-pr));
end if;
d:=jsonb_set(d,'{progression}',g);

end if;
if p_action<>'start' then insert into public.aiu_personnel_slot_capacity(user_id,capacity) values(u,p_slot) on conflict(user_id) do update set capacity=excluded.capacity; end if;
update public.player_saves set save_data=d where user_id=u returning save_version into v;
if v is distinct from p_version+1 then raise exception 'Save version update failed'; end if;
insert into public.aiu_personnel_slot_receipts(user_id,request_id,action,target_slot,old_save_version,new_save_version) values(u,p_request,p_action,p_slot,p_version,v);
return jsonb_build_object('success',true,'duplicate',false,'save_data',d,'save_version',v,'status',public.aiu_personnel_slot_status());
end $function$
;
revoke all on function public.aiu_personnel_slot_action(uuid,bigint,text,integer,text) from public,anon,authenticated;
