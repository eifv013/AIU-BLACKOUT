-- 2026-12-05 TEST DB 전용 (biqeyjrcrushhbsndlnr). LIVE DB에는 적용하지 않음.
-- 1) 전투 보급관 상품 9종: 고정 2종 + 유물 4종 → 7종
-- 2) 응급 처치, 회수 비콘을 방문마다 다시 살 수 있게: 2번째 방문부터 방문 번호가 붙은 상품(v2_med_2 ...)을 내려 줌.
--    구매 기록의 (run_id, offer_id) 기본키와 "already purchased" 검사는 그대로 유지.
ALTER TABLE public.aiu_field_supply_offers DROP CONSTRAINT IF EXISTS aiu_field_supply_offers_offer_id_check;
ALTER TABLE public.aiu_field_supply_offers ADD CONSTRAINT aiu_field_supply_offers_offer_id_check
  CHECK (offer_id ~ '^[a-z]{2,16}$' OR offer_id ~ '^v2_(med|drone)(_[0-9]{1,2})?$' OR offer_id ~ '^v2_art_[a-z]+[1-4]$');
INSERT INTO public.aiu_field_supply_offers(offer_id,name,price,sort,active)
SELECT 'v2_med_'||g,'응급 처치',5,100,false FROM generate_series(2,99) g
UNION ALL SELECT 'v2_drone_'||g,'회수 비콘',5,101,false FROM generate_series(2,99) g
ON CONFLICT (offer_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.aiu_field_supply_v2_visit(p_run uuid, p_visit integer, p_seconds integer, p_owned text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); r public.aiu_run_audit%ROWTYPE; v public.aiu_field_supply_v2_visits%ROWTYPE; lastvisit integer; lastsec integer; ids text[]; excluded text[]:=coalesce(p_owned,ARRAY[]::text[]); roll double precision; tier integer; chosen text; i integer; sfx text;
BEGIN
IF u IS NULL OR p_run IS NULL OR p_visit IS NULL OR p_seconds IS NULL OR p_visit<1 OR p_seconds<0 OR cardinality(excluded)>5 OR array_position(excluded,NULL) IS NOT NULL THEN RAISE EXCEPTION 'Invalid visit'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(u::text,401));
SELECT * INTO r FROM public.aiu_run_audit WHERE run_id=p_run AND user_id=u AND status='open' AND finished_at IS NULL FOR UPDATE;
IF NOT FOUND OR NOT public.aiu_combat_server_enabled() OR NOT EXISTS(SELECT 1 FROM public.aiu_combat_run_snapshots WHERE run_id=p_run AND user_id=u) THEN RAISE EXCEPTION 'Combat session not open'; END IF;
SELECT * INTO v FROM public.aiu_field_supply_v2_visits WHERE run_id=p_run AND visit=p_visit;
IF FOUND THEN RETURN jsonb_build_object('success',true,'visit',p_visit,'offers',to_jsonb(v.offers)); END IF;
SELECT coalesce(max(visit),0),coalesce(max(seconds),-1000) INTO lastvisit,lastsec FROM public.aiu_field_supply_v2_visits WHERE run_id=p_run;
IF p_visit<>lastvisit+1 OR p_seconds>extract(epoch FROM clock_timestamp()-r.started_at)+10 OR p_seconds<(CASE WHEN r.operation='endless' THEN 75 ELSE 120 END) OR p_seconds-lastsec<60 OR p_visit>(CASE WHEN r.operation='endless' THEN p_seconds/300+1 WHEN r.operation='rush' THEN 1 ELSE 4 END) THEN RAISE EXCEPTION 'Visit timing rejected'; END IF;
sfx:=CASE WHEN p_visit<=1 THEN '' ELSE '_'||least(p_visit,99)::text END;
ids:=ARRAY['v2_med'||sfx,'v2_drone'||sfx];
excluded:=excluded||ARRAY(SELECT regexp_replace(substring(offer_id from 8),'[1-4]$','') FROM public.aiu_field_supply_purchases WHERE run_id=p_run AND left(offer_id,7)='v2_art_');
IF cardinality(coalesce(p_owned,ARRAY[]::text[]))<5 THEN
FOR i IN 1..7 LOOP
chosen:=NULL;
roll:=random();tier:=CASE WHEN roll<.4 THEN 1 WHEN roll<.7 THEN 2 WHEN roll<.9 THEN 3 ELSE 4 END;
SELECT offer_id INTO chosen FROM public.aiu_field_supply_offers WHERE left(offer_id,7)='v2_art_' AND price=tier*10 AND NOT(regexp_replace(substring(offer_id from 8),'[1-4]$','')=ANY(excluded)) ORDER BY random() LIMIT 1;
IF chosen IS NOT NULL THEN ids:=array_append(ids,chosen);excluded:=array_append(excluded,regexp_replace(substring(chosen from 8),'[1-4]$','')); END IF;
END LOOP; END IF;
INSERT INTO public.aiu_field_supply_v2_visits(run_id,user_id,visit,seconds,offers) VALUES(p_run,u,p_visit,p_seconds,ids);
RETURN jsonb_build_object('success',true,'visit',p_visit,'offers',to_jsonb(ids));
END $function$;
