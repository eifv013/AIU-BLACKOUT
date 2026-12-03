CREATE OR REPLACE FUNCTION public.aiu_admin_wallet_amount_check()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH evidence AS (
 SELECT user_id,old_save_version ov,new_save_version nv,jsonb_build_object('credits',credits,'cores',cores,'alloy',alloy,'tacticalData',data,'residualCore',residual,'prisms',prisms) expected,NULL::jsonb wb,NULL::jsonb wa FROM public.aiu_combat_settlement_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,NULL,wallet_before,wallet_after FROM public.aiu_growth_request_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,NULL,wallet_before,wallet_after FROM public.aiu_supply_mission_request_receipts
 UNION ALL SELECT target_user_id,(result_data->>'old_save_version')::bigint,(result_data->>'new_save_version')::bigint,(SELECT jsonb_object_agg(k,CASE WHEN k=result_data->>'currency' THEN result_data->'delta' ELSE '0'::jsonb END) FROM unnest(ARRAY['credits','cores','alloy','tacticalData','residualCore','prisms']) k),NULL,NULL FROM public.aiu_admin_action_logs WHERE action='adjust_wallet' AND jsonb_typeof(result_data->'old_save_version')='number' AND jsonb_typeof(result_data->'new_save_version')='number'
 ), compared AS (
 SELECT l.entry_id,l.user_id,count(e.user_id) candidates,bool_and(CASE WHEN e.expected IS NOT NULL THEN e.expected=l.delta WHEN e.wb IS NOT NULL AND e.wa IS NOT NULL THEN (SELECT bool_and(CASE WHEN jsonb_typeof(e.wb->k)='number' AND jsonb_typeof(e.wa->k)='number' AND jsonb_typeof(l.delta->k)='number' THEN (e.wa->>k)::numeric-(e.wb->>k)::numeric=(l.delta->>k)::numeric ELSE false END) FROM unnest(ARRAY['credits','cores','alloy','tacticalData','residualCore','prisms']) k) ELSE false END) matches
 FROM public.aiu_wallet_ledger l LEFT JOIN evidence e ON e.user_id=l.user_id AND e.ov=l.old_version AND e.nv=l.new_version GROUP BY l.entry_id,l.user_id
 )
 SELECT jsonb_build_object('success',true,'total',count(*),'matched',count(*) FILTER(WHERE candidates=1 AND matches),'mismatch',count(*) FILTER(WHERE candidates=1 AND NOT matches),'unmatched',count(*) FILTER(WHERE candidates=0),'ambiguous',count(*) FILTER(WHERE candidates>1),'accounts',coalesce(jsonb_agg(DISTINCT user_id) FILTER(WHERE candidates=1 AND NOT matches),'[]'::jsonb)) INTO result FROM compared;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.aiu_admin_wallet_amount_check() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_amount_check() TO authenticated;