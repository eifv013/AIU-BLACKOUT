-- 2026-12-21 (TEST 적용 완료): 유물을 6개 이상 가지면 보급관 방문이 'Invalid visit'으로 거절돼
-- "보급품 조회 실패" 화면만 나오던 문제. 유물 개수 제한은 원래 없음(2026-12-09 결정).
-- 잘못된 요청 방지용 상한만 유물 종류 수(20)보다 넉넉한 40으로 바꿈. 나머지 함수 내용은 그대로.
DO $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef('public.aiu_field_supply_v2_visit(uuid,integer,integer,text[])'::regprocedure) INTO d;
  IF position('cardinality(excluded)>5' in d)=0 THEN RAISE EXCEPTION 'pattern not found'; END IF;
  d:=replace(d,'cardinality(excluded)>5','cardinality(excluded)>40');
  EXECUTE d;
END $$;

-- 추가 1: 한 작전에서 유물 5종을 산 뒤 6번째 유물 구매 거절(aiu_field_supply_purchase 'Artifact limit') 제거. 같은 종류 중복·하위 등급 재구매 금지는 그대로.
DO $$
DECLARE d text; o text:=' OR ((SELECT count(DISTINCT regexp_replace(x.offer_id,''[1-4]$'','''')) FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND left(x.offer_id,7)=''v2_art_'')>=5 AND NOT EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases x WHERE x.run_id=p_run AND regexp_replace(x.offer_id,''[1-4]$'','''')=regexp_replace(p_offer,''[1-4]$'',''''))))';
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p WHERE proname='aiu_field_supply_purchase' AND pronamespace='public'::regnamespace;
  IF position(o in d)=0 THEN RAISE EXCEPTION 'pattern not found'; END IF;
  d:=replace(d,o,')');
  EXECUTE d;
END $$;

-- 추가 2: '보유 5개 이상이면 강화 상품 먼저' 분기 끔(게임 쪽은 12-09부터 제한 없음이라 이미 안 돌아감, 서버도 맞춤).
DO $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef('public.aiu_field_supply_v2_visit(uuid,integer,integer,text[])'::regprocedure) INTO d;
  IF position('cardinality(coalesce(p_owned,ARRAY[]::text[]))>=5' in d)=0 THEN RAISE EXCEPTION 'pattern not found'; END IF;
  d:=replace(d,'IF cardinality(coalesce(p_owned,ARRAY[]::text[]))>=5 THEN','IF false THEN -- 2026-12-21 유물 개수 제한 없음(이전: 보유 5개 이상)');
  EXECUTE d;
END $$;
