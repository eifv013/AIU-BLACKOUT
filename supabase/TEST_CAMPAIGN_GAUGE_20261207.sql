-- 2026-12-07 TEST DB만 적용(biqeyjrcrushhbsndlnr). LIVE 미적용.
-- 정규 격리(campaign)가 정화 게이지 방식(10~15분)으로 바뀌어, 승리 검사(completion)의 작전 길이 기준을 지역별 길이 → 최소 600초로 바꿈.
do $$
declare d text; o text:='else (array[600,900,1200,720,900,900,900,720,900,1200,900,900,720,900,1200,900,900,1200,1200,1200])[r.sector+1] end;';
begin
  d:=pg_get_functiondef('public.aiu_run_report_internal(uuid,integer,integer,integer,boolean,integer,integer,integer,integer,integer,integer)'::regprocedure);
  if position(o in d)=0 then raise exception 'pattern not found'; end if;
  d:=replace(d,o,'else 600 end; /* 2026-12-07 campaign gauge: min 10 min */');
  execute d;
end $$;
