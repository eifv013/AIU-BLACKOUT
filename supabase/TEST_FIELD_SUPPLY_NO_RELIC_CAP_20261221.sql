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
