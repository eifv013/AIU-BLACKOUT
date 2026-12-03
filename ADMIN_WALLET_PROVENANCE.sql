CREATE OR REPLACE FUNCTION public.aiu_admin_wallet_provenance()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH evidence AS (
 SELECT user_id,old_save_version ov,new_save_version nv,'combat' source FROM public.aiu_combat_settlement_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,'growth' FROM public.aiu_growth_request_receipts
 UNION ALL SELECT user_id,old_save_version,new_save_version,CASE request_kind WHEN 'mission' THEN 'mission' WHEN 'shop' THEN 'shop' ELSE 'other' END FROM public.aiu_supply_mission_request_receipts
 UNION ALL SELECT target_user_id,(result_data->>'old_save_version')::bigint,(result_data->>'new_save_version')::bigint,'admin' FROM public.aiu_admin_action_logs WHERE action='adjust_wallet' AND jsonb_typeof(result_data->'old_save_version')='number' AND jsonb_typeof(result_data->'new_save_version')='number'
 ), matched AS (
 SELECT l.entry_id,CASE WHEN count(e.source)=1 THEN min(e.source) WHEN count(e.source)>1 THEN 'ambiguous' ELSE 'unmatched' END source
 FROM public.aiu_wallet_ledger l LEFT JOIN evidence e ON e.user_id=l.user_id AND e.ov=l.old_version AND e.nv=l.new_version
 WHERE EXISTS(SELECT 1 FROM jsonb_each(l.delta) d WHERE CASE WHEN jsonb_typeof(d.value)='number' THEN (d.value::text)::numeric>0 ELSE false END)
 GROUP BY l.entry_id
 ), counts AS (SELECT source,count(*) n FROM matched GROUP BY source)
 SELECT jsonb_build_object('success',true,'total',coalesce(sum(n),0),'counts',coalesce(jsonb_object_agg(source,n),'{}'::jsonb)) INTO result FROM counts;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.aiu_admin_wallet_provenance() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_provenance() TO authenticated;