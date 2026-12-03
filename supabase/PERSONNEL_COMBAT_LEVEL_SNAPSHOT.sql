alter table public.aiu_combat_supply_receipts add column if not exists personnel_levels jsonb not null default '{}'::jsonb check(jsonb_typeof(personnel_levels)='object');
do $patch$
declare f text; a text; b text;
begin
f:=pg_get_functiondef('public.aiu_run_begin_with_supplies(uuid,text,text,integer,integer,bigint,jsonb)'::regprocedure);
a:='''supplies'', receipt.consumed_supplies,';
if strpos(f,a)=0 then raise exception 'Missing replay anchor'; end if;
f:=replace(f,a,a||' ''personnel_levels'', receipt.personnel_levels,');
a:='-- 18. RETURN SERVER-APPROVED SUPPLIES';
b:='UPDATE public.aiu_combat_supply_receipts SET personnel_levels=coalesce((select jsonb_object_agg(trait_id,level) from public.aiu_personnel_trait_levels where user_id=u and agent_id=p_agent),''{}''::jsonb) WHERE run_id=v_run AND user_id=u RETURNING * INTO STRICT receipt; ';
if strpos(f,a)=0 then raise exception 'Missing capture anchor'; end if;
f:=replace(f,a,b||chr(10)||a);
a:='''supplies'', v_consumed,';
if strpos(f,a)=0 then raise exception 'Missing response anchor'; end if;
f:=replace(f,a,a||' ''personnel_levels'', receipt.personnel_levels,');
execute f;
end $patch$;