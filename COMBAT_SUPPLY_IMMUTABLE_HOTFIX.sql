DO $fix$ DECLARE f text; a text; BEGIN
f:=replace(pg_get_functiondef('public.aiu_run_begin_with_supplies(uuid,text,text,integer,integer,bigint,jsonb)'::regprocedure),chr(13),'');
a:='UPDATE public.aiu_combat_supply_receipts SET personnel_levels=coalesce((select jsonb_object_agg(trait_id,level) from public.aiu_personnel_trait_levels where user_id=u and agent_id=p_agent),''{}''::jsonb) WHERE run_id=v_run AND user_id=u RETURNING * INTO STRICT receipt;';
IF strpos(f,a)=0 THEN IF f LIKE '%new_save_version, personnel_levels%' THEN RETURN; END IF; RAISE EXCEPTION 'Missing update anchor'; END IF;
f:=regexp_replace(f,'(stock_after,\s*old_save_version,\s*new_save_version)(\s*\)\s*VALUES)', '\1, personnel_levels\2');
f:=regexp_replace(f,'(v_after,\s*p_expected_version,\s*v_version)\s*\);', '\1, coalesce((select jsonb_object_agg(trait_id,level) from public.aiu_personnel_trait_levels where user_id=u and agent_id=p_agent),''{}''::jsonb)) RETURNING * INTO STRICT receipt;');
f:=replace(f,a,'');
IF f NOT LIKE '%new_save_version, personnel_levels%' OR f NOT LIKE '%RETURNING * INTO STRICT receipt%' THEN RAISE EXCEPTION 'Missing insert anchor'; END IF;
EXECUTE f;
END $fix$;