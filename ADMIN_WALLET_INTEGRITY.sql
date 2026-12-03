CREATE OR REPLACE FUNCTION public.aiu_admin_wallet_integrity()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH latest AS (SELECT DISTINCT ON(user_id) user_id,after_wallet,new_version FROM public.aiu_wallet_ledger ORDER BY user_id,entry_id DESC),
 checked AS (SELECT s.user_id,l.user_id IS NOT NULL AS covered, l.user_id IS NOT NULL AND l.after_wallet IS DISTINCT FROM public.aiu_wallet_snapshot(s.save_data) AS mismatch FROM public.player_saves s LEFT JOIN latest l ON l.user_id=s.user_id)
 SELECT jsonb_build_object('success',true,'total',count(*),'covered',count(*) FILTER(WHERE covered),'uncovered',count(*) FILTER(WHERE NOT covered),'mismatch_count',count(*) FILTER(WHERE mismatch),'accounts',coalesce(jsonb_agg(jsonb_build_object('user_id',c.user_id,'nickname',i.nickname,'personnel_id',i.personnel_id,'email',u.email)) FILTER(WHERE mismatch),'[]'::jsonb)) INTO result FROM checked c LEFT JOIN public.aiu_personnel_identity i ON i.user_id=c.user_id LEFT JOIN auth.users u ON u.id=c.user_id;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.aiu_admin_wallet_integrity() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aiu_admin_wallet_integrity() TO authenticated;