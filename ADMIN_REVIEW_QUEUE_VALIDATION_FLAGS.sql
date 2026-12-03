CREATE OR REPLACE FUNCTION public.aiu_admin_review_queue()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE result jsonb;
BEGIN
 PERFORM public.aiu_require_admin_access(false);
 WITH latest AS (SELECT DISTINCT ON (run_id) run_id,review_status FROM public.aiu_combat_reviews ORDER BY run_id,created_at DESC,id DESC),
 pending AS (SELECT r.user_id,r.run_id,coalesce(l.review_status,'flagged') AS reason, r.flags FROM public.aiu_run_audit r LEFT JOIN latest l ON l.run_id=r.run_id WHERE l.review_status IN ('investigation_required','recovery_requested') OR (l.run_id IS NULL AND (r.status='flagged' OR cardinality(r.flags)>0))),
 grouped AS (SELECT user_id,count(*) AS pending_count, count(*) FILTER(WHERE cardinality(flags)>0) AS validation_count, count(*) FILTER(WHERE reason='recovery_requested') AS recovery_count FROM pending GROUP BY user_id)
 SELECT jsonb_build_object('success',true,'total',count(*),'accounts',coalesce(jsonb_agg(jsonb_build_object('user_id',g.user_id,'nickname',i.nickname,'personnel_id',i.personnel_id,'email',u.email,'pending_count',g.pending_count,'recovery_count',g.recovery_count,'validation_count',g.validation_count) ORDER BY g.pending_count DESC,g.user_id),'[]'::jsonb)) INTO result FROM grouped g LEFT JOIN public.aiu_personnel_identity i ON i.user_id=g.user_id LEFT JOIN auth.users u ON u.id=g.user_id;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.aiu_admin_review_queue() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aiu_admin_review_queue() TO authenticated;