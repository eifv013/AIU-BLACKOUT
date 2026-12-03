do $migration$
declare f text;
begin
select pg_get_functiondef('public.aiu_personnel_slot_action(uuid,bigint,text,integer,text)'::regprocedure) into f;
if strpos(f,'raise exception ''Slot purchase pending mastery validation'';')=0 then raise exception 'Unexpected function'; end if;
f:=replace(f,'raise exception ''Slot purchase pending mastery validation'';', $patch$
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
$patch$);
f:=replace(f,'insert into public.aiu_personnel_slot_capacity(user_id,capacity) values(u,p_slot) on conflict(user_id) do update set capacity=excluded.capacity;','if p_action<>''start'' then insert into public.aiu_personnel_slot_capacity(user_id,capacity) values(u,p_slot) on conflict(user_id) do update set capacity=excluded.capacity; end if;');
execute f;
end $migration$;