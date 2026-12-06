-- 2026-12-06 TEST DB 전용 (biqeyjrcrushhbsndlnr). LIVE DB에는 적용하지 않음.
-- 전투 보급관: 유물 보유 한도(5개)에 닿은 뒤 방문하면 유물이 하나도 안 나오던 문제.
-- 1) 방문 함수: p_owned를 등급 붙은 번호(critd3)로 받아 계열로 바꿔 비교. 한도에 닿으면 보유 유물의 다음 등급을 강화 상품으로 내놓음.
-- 2) 구매 함수: 같은 계열이라도 더 높은 등급이면(강화) 살 수 있게. 계열 수 5개 한도는 그대로.
CREATE OR REPLACE FUNCTION public.aiu_field_supply_v2_visit(p_run uuid, p_visit integer, p_seconds integer, p_owned text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE u uuid:=auth.uid(); r public.aiu_run_audit%ROWTYPE; v public.aiu_field_supply_v2_visits%ROWTYPE; lastvisit integer; lastsec integer; ids text[]; excluded text[]:=ARRAY(SELECT regexp_replace(x,'[1-4]$','') FROM unnest(coalesce(p_owned,ARRAY[]::text[])) x); roll double precision; tier integer; chosen text; i integer; sfx text;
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
END LOOP;
ELSE
-- 유물 보유 한도(5개)에 닿으면 보유 유물의 한 단계 위 등급을 강화 상품으로 내놓음(p_owned는 등급이 붙은 유물 번호, 예: critd3)
ids:=ids||ARRAY(SELECT 'v2_art_'||s.nx FROM (SELECT regexp_replace(x,'[1-4]$','')||(right(x,1)::int+1)::text nx FROM unnest(p_owned) x WHERE x ~ '[1-3]$') s WHERE EXISTS(SELECT 1 FROM public.aiu_field_supply_offers f WHERE f.offer_id='v2_art_'||s.nx));
END IF;
INSERT INTO public.aiu_field_supply_v2_visits(run_id,user_id,visit,seconds,offers) VALUES(p_run,u,p_visit,p_seconds,ids);
RETURN jsonb_build_object('success',true,'visit',p_visit,'offers',to_jsonb(ids));
END $function$;

-- 구매 함수: 계열 중복 금지 규칙만 바꿈(더 높은 등급이면 강화로 허용)
DO $do$
DECLARE d text:=pg_get_functiondef('public.aiu_field_supply_purchase(uuid,uuid,text,integer,integer,integer,integer,integer,bigint)'::regprocedure);
BEGIN
IF position($o$IF left(p_offer,7)='v2_art_' AND (EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND regexp_replace(x.offer_id,'[1-4]$','')=regexp_replace(p_offer,'[1-4]$','')) OR (SELECT count(*) FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND left(x.offer_id,7)='v2_art_')>=5) THEN$o$ in d)=0 THEN RAISE EXCEPTION 'purchase rule not found'; END IF;
EXECUTE replace(d,$o$IF left(p_offer,7)='v2_art_' AND (EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND regexp_replace(x.offer_id,'[1-4]$','')=regexp_replace(p_offer,'[1-4]$','')) OR (SELECT count(*) FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND left(x.offer_id,7)='v2_art_')>=5) THEN$o$,$n$IF left(p_offer,7)='v2_art_' AND (EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND regexp_replace(x.offer_id,'[1-4]$','')=regexp_replace(p_offer,'[1-4]$','') AND right(x.offer_id,1)>=right(p_offer,1)) OR ((SELECT count(DISTINCT regexp_replace(x.offer_id,'[1-4]$','')) FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND left(x.offer_id,7)='v2_art_')>=5 AND NOT EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND regexp_replace(x.offer_id,'[1-4]$','')=regexp_replace(p_offer,'[1-4]$','')))) THEN$n$);
END $do$;
