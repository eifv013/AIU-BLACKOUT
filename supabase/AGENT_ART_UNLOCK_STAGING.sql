-- TEST staging only. Release stays disabled until actual image assets are published.
BEGIN;
ALTER TABLE public.aiu_growth_request_receipts DROP CONSTRAINT aiu_growth_request_receipts_request_kind_check;
ALTER TABLE public.aiu_growth_request_receipts ADD CONSTRAINT aiu_growth_request_receipts_request_kind_check CHECK (request_kind IN ('research','development','agent_art'));
CREATE UNIQUE INDEX IF NOT EXISTS aiu_agent_art_once ON public.aiu_growth_request_receipts (user_id, (request_payload->>'agent')) WHERE request_kind='agent_art';
CREATE TABLE IF NOT EXISTS public.aiu_agent_art_release (singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), enabled boolean NOT NULL DEFAULT false, price integer NOT NULL DEFAULT 5 CHECK(price BETWEEN 1 AND 1000));
ALTER TABLE public.aiu_agent_art_release ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_agent_art_release FROM PUBLIC, anon, authenticated;
INSERT INTO public.aiu_agent_art_release(singleton,enabled,price) VALUES(true,false,5) ON CONFLICT(singleton) DO NOTHING;

CREATE OR REPLACE FUNCTION public.aiu_agent_art_status()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); cfg public.aiu_agent_art_release%ROWTYPE; ids jsonb;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 SELECT * INTO STRICT cfg FROM public.aiu_agent_art_release WHERE singleton;
 SELECT COALESCE(jsonb_agg(r.request_payload->>'agent' ORDER BY r.request_payload->>'agent'),'[]'::jsonb) INTO ids FROM public.aiu_growth_request_receipts r WHERE r.user_id=u AND r.request_kind='agent_art';
 RETURN jsonb_build_object('enabled',cfg.enabled AND public.aiu_combat_server_enabled() AND public.aiu_my_save_requires_server(),'price',cfg.price,'unlocked',ids);
END; $$;

CREATE OR REPLACE FUNCTION public.aiu_purchase_agent_art(p_request uuid,p_agent text,p_expected_version bigint,p_expected_price integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); s public.player_saves%ROWTYPE; f public.player_saves%ROWTYPE; cfg public.aiu_agent_art_release%ROWTYPE; prior public.aiu_growth_request_receipts%ROWTYPE; payload jsonb; before_wallet jsonb; after_wallet jsonb; balance bigint;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF p_expected_price IS NULL OR p_expected_price NOT BETWEEN 1 AND 1000 OR p_request IS NULL OR p_expected_version IS NULL OR p_expected_version<0 OR p_agent IS NULL OR p_agent NOT IN ('nightfall','vesper','blaze','longshot','rampart','halo','scanner','breaker','echo','inferno','frost','anchor','thunder','vortex','requiem','ironside','blackbox','ghost','judge','aegis','oracle','eclipse','reaper','bolt','phantom','titan','exorcist') THEN RAISE EXCEPTION 'Invalid agent art request'; END IF;
 PERFORM public.aiu_require_combat_idle(u);
 IF NOT public.aiu_combat_server_enabled() OR NOT public.aiu_my_save_requires_server() THEN RAISE EXCEPTION 'Agent art unavailable'; END IF;
 SELECT * INTO STRICT s FROM public.player_saves WHERE user_id=u FOR UPDATE;
 payload:=jsonb_build_object('action','unlock_art','agent',p_agent,'price',p_expected_price);
 SELECT * INTO prior FROM public.aiu_growth_request_receipts r WHERE r.user_id=u AND r.request_id=p_request;
 IF FOUND THEN
  IF prior.request_kind IS DISTINCT FROM 'agent_art' OR prior.request_payload IS DISTINCT FROM payload OR prior.old_save_version IS DISTINCT FROM p_expected_version THEN RAISE EXCEPTION 'Agent art request payload mismatch'; END IF;
  RETURN jsonb_build_object('success',true,'duplicate',true,'changed',true,'agent_id',p_agent,'unlocked',true,'spent',(prior.wallet_before->>'cores')::bigint-(prior.wallet_after->>'cores')::bigint,'wallet_before',prior.wallet_before,'wallet_after',prior.wallet_after,'save_data',s.save_data,'save_version',s.save_version);
 END IF;
 IF s.save_version IS DISTINCT FROM p_expected_version THEN RAISE EXCEPTION 'Save version conflict'; END IF;
 before_wallet:=public.aiu_wallet_snapshot(s.save_data);
 IF EXISTS(SELECT 1 FROM public.aiu_growth_request_receipts r WHERE r.user_id=u AND r.request_kind='agent_art' AND r.request_payload->>'agent'=p_agent) THEN
  RETURN jsonb_build_object('success',true,'duplicate',false,'changed',false,'agent_id',p_agent,'unlocked',true,'spent',0,'wallet_before',before_wallet,'wallet_after',before_wallet,'save_data',s.save_data,'save_version',s.save_version);
 END IF;
 SELECT * INTO STRICT cfg FROM public.aiu_agent_art_release WHERE singleton FOR SHARE;
 IF NOT cfg.enabled THEN RAISE EXCEPTION 'Agent art unavailable'; END IF;
 IF cfg.price IS DISTINCT FROM p_expected_price THEN RAISE EXCEPTION 'Agent art price changed'; END IF;
 balance:=public.aiu_growth_safe_integer(s.save_data#>'{progression,cores}');
 IF balance<cfg.price THEN RAISE EXCEPTION 'Insufficient cores'; END IF;
 UPDATE public.player_saves SET save_data=jsonb_set(s.save_data,'{progression,cores}',to_jsonb(balance-cfg.price),false) WHERE user_id=u RETURNING * INTO f;
 IF f.save_version IS DISTINCT FROM s.save_version+1 THEN RAISE EXCEPTION 'Agent art save version update failed'; END IF;
 after_wallet:=public.aiu_wallet_snapshot(f.save_data);
 IF after_wallet IS DISTINCT FROM jsonb_set(before_wallet,'{cores}',to_jsonb(balance-cfg.price),false) THEN RAISE EXCEPTION 'Agent art wallet mismatch'; END IF;
 INSERT INTO public.aiu_growth_request_receipts(user_id,request_id,request_kind,request_payload,old_save_version,new_save_version,wallet_before,wallet_after) VALUES(u,p_request,'agent_art',payload,s.save_version,f.save_version,before_wallet,after_wallet);
 RETURN jsonb_build_object('success',true,'duplicate',false,'changed',true,'agent_id',p_agent,'unlocked',true,'spent',cfg.price,'wallet_before',before_wallet,'wallet_after',after_wallet,'save_data',f.save_data,'save_version',f.save_version);
END; $$;
REVOKE ALL ON FUNCTION public.aiu_agent_art_status() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.aiu_purchase_agent_art(uuid,text,bigint,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.aiu_agent_art_status() TO authenticated;
GRANT EXECUTE ON FUNCTION public.aiu_purchase_agent_art(uuid,text,bigint,integer) TO authenticated;
COMMIT;
