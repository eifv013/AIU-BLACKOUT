-- 2026-12-16 TEST: 출격 장비 '응급 의료 지원(heal, 최대 체력 +10)' → '냉각 장치 지원(cool, 쿨타임 -5%)'
-- 1) 출격 승인 함수의 장비 목록, 2) 보급 구매 함수의 상품/묶음, 3) 기존 저장의 heal 재고를 cool로 옮김
do $$
declare d text;
begin
  d := pg_get_functiondef('public.aiu_run_begin_with_supplies(uuid,text,text,integer,integer,bigint,jsonb)'::regprocedure);
  if (length(d)-length(replace(d,'''heal''','')))/6 <> 1 then raise exception 'run_begin: heal 개수 이상'; end if;
  execute replace(d,'''heal''','''cool''');
  d := pg_get_functiondef('public.aiu_shop_purchase(bigint,text,uuid,text)'::regprocedure);
  if strpos(d,'(''heal'',''credits'',350,3,''daily'',''heal'',1)')=0 or strpos(d,'array[''heal'',''ammo'',''scan'']')=0 then raise exception 'shop: 문자열 없음'; end if;
  d := replace(d,'(''heal'',''credits'',350,3,''daily'',''heal'',1)','(''cool'',''credits'',350,3,''daily'',''cool'',1)');
  d := replace(d,'array[''heal'',''ammo'',''scan'']','array[''cool'',''ammo'',''scan'']');
  execute d;
end $$;
