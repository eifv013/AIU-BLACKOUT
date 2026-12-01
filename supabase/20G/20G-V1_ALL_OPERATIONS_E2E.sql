-- =====================================================================
-- 20G-V1_ALL_OPERATIONS_E2E  (검증, 마지막에 ROLLBACK)
-- 임시 플레이어를 서버 전환시킨 뒤, 작전 6종 x 구역 20 x 난이도 3 = 360개 조합을
-- 출격(run_begin_with_supplies) -> 종료(run_finish_v2) -> 보상 정산까지 실제 서버 함수로 실행한다.
-- 각 조합은 끝나면 되돌리고(하위 블록 예외) 다음 조합을 같은 저장 상태에서 시작한다.
-- 추가: 없는 구역(20), 상한 초과 보고, 정산 중복 요청.
-- =====================================================================
BEGIN;
CREATE TEMP TABLE t_v1 (n serial, k text, ok boolean, d text) ON COMMIT DROP;
DO $t$
#variable_conflict use_variable
DECLARE
  u uuid := gen_random_uuid(); v bigint; r jsonb; f jsonb; e text; c0 bigint; c1 bigint; cap bigint;
  ops text[] := ARRAY['campaign','endless','rush','emergency','classified','exploration'];
  op text; sec int; dif int; dur int; boss int; ok boolean;
  good jsonb := '{"profile":{"credits":1000,"damage":0,"health":0,"speed":0,"clears":0},"progression":{"owned":["nightfall"],"researchJobs":[],"records":[],"sectorUnlocked":19,"agentClears":{"nightfall":{"0:0":true,"1:0":true,"2:0":true,"3:0":true}}}}';
BEGIN
  INSERT INTO auth.users(id,aud,role,email) VALUES (u,'authenticated','authenticated','e2e-'||u||'@invalid.test');
  INSERT INTO public.aiu_account_roles(user_id,role,ranking_excluded) VALUES (u,'player',false) ON CONFLICT (user_id) DO UPDATE SET role=EXCLUDED.role;
  INSERT INTO public.player_saves(user_id,save_data,game_version) VALUES (u,good,'3.4.3.1');
  UPDATE public.aiu_combat_rollout_control SET enabled=true WHERE id=1;
  PERFORM set_config('request.jwt.claim.sub',u::text,true);
  SELECT save_version INTO v FROM public.player_saves WHERE user_id=u;
  EXECUTE 'SET LOCAL ROLE authenticated';
  r := public.aiu_activate_my_combat_server('4.1.0',v);
  EXECUTE 'RESET ROLE';
  INSERT INTO t_v1(k,ok,d) VALUES ('00 전환', r->>'activated'='true', r::text);

  FOREACH op IN ARRAY ops LOOP
    FOR sec IN 0..19 LOOP
      FOR dif IN 0..2 LOOP
        e := NULL; ok := false;
        dur := CASE op WHEN 'rush' THEN 300 WHEN 'emergency' THEN 300 WHEN 'classified' THEN 600 WHEN 'exploration' THEN 600
                       WHEN 'endless' THEN 1200 ELSE (ARRAY[600,900,1200,720,900,900,900,720,900,1200,900,900,720,900,1200,900,900,1200,1200,1200])[sec+1] END;
        boss := CASE op WHEN 'rush' THEN 5 WHEN 'endless' THEN dur/300+1 ELSE 3 END;
        SELECT max_credits INTO cap FROM public.aiu_combat_reward_policy WHERE operation=op AND sector=sec AND difficulty=dif AND enabled;
        BEGIN
          SELECT save_version, (save_data#>>'{profile,credits}')::bigint INTO v, c0 FROM public.player_saves WHERE user_id=u;
          EXECUTE 'SET LOCAL ROLE authenticated';
          r := public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall',op,sec,dif,v,'[]'::jsonb);
          EXECUTE 'RESET ROLE';
          -- 실제 전투 시간이 흐른 것처럼 시작 시각을 앞당김
          UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - make_interval(secs => dur + 30) WHERE run_id = (r->>'run_id')::uuid;
          EXECUTE 'SET LOCAL ROLE authenticated';
          f := public.aiu_run_finish_v2((r->>'run_id')::uuid, (r->>'save_version')::bigint, dur, dur*2, boss, op<>'endless', 20, 500, 0);
          EXECUTE 'RESET ROLE';
          SELECT (save_data#>>'{profile,credits}')::bigint INTO c1 FROM public.player_saves WHERE user_id=u;
          ok := f->>'settled'='true' AND c1 > c0 AND c1 - c0 <= cap
                AND NOT EXISTS (SELECT 1 FROM public.aiu_run_audit WHERE user_id=u AND status='open');
          e := 'credits +'||(c1-c0)||' / cap '||cap||' status='||coalesce(f->>'status','')||' flags='||coalesce(f->>'flags','[]');
          RAISE EXCEPTION '__undo__';
        EXCEPTION WHEN OTHERS THEN
          IF SQLERRM <> '__undo__' THEN e := 'ERROR '||SQLERRM; ok := false; END IF;
          EXECUTE 'RESET ROLE';
        END;
        INSERT INTO t_v1(k,ok,d) VALUES (op||' '||sec||'/'||dif, ok, e);
      END LOOP;
    END LOOP;
  END LOOP;

  -- 없는 구역(20)
  BEGIN
    SELECT save_version INTO v FROM public.player_saves WHERE user_id=u;
    EXECUTE 'SET LOCAL ROLE authenticated';
    r := public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',20,0,v,'[]'::jsonb);
    e := 'NOT BLOCKED'; RAISE EXCEPTION '__undo__';
  EXCEPTION WHEN OTHERS THEN IF SQLERRM <> '__undo__' THEN e := SQLERRM; END IF; EXECUTE 'RESET ROLE'; END;
  INSERT INTO t_v1(k,ok,d) VALUES ('91 없는 구역 20 차단', e <> 'NOT BLOCKED', e);

  -- 같은 정산을 두 번 보내도 한 번만 지급
  BEGIN
    SELECT save_version INTO v FROM public.player_saves WHERE user_id=u;
    EXECUTE 'SET LOCAL ROLE authenticated';
    r := public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,1,v,'[]'::jsonb);
    EXECUTE 'RESET ROLE';
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '700 seconds' WHERE run_id=(r->>'run_id')::uuid;
    EXECUTE 'SET LOCAL ROLE authenticated';
    f := public.aiu_run_finish_v2((r->>'run_id')::uuid,(r->>'save_version')::bigint,600,1200,3,true,20,500,0);
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c0 FROM public.player_saves WHERE user_id=u;
    f := public.aiu_run_finish_v2((r->>'run_id')::uuid,(r->>'save_version')::bigint,600,1200,3,true,20,500,0);
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c1 FROM public.player_saves WHERE user_id=u;
    EXECUTE 'RESET ROLE';
    e := 'duplicate='||coalesce(f->>'duplicate','?')||' second_delta='||(c1-c0);
    ok := c1 = c0;
    RAISE EXCEPTION '__undo__';
  EXCEPTION WHEN OTHERS THEN IF SQLERRM <> '__undo__' THEN e := 'ERROR '||SQLERRM; ok:=false; END IF; EXECUTE 'RESET ROLE'; END;
  INSERT INTO t_v1(k,ok,d) VALUES ('92 정산 중복 요청 1회만 지급', ok, e);

  -- 상한보다 큰 전투 중 크레딧 보고는 거부
  BEGIN
    SELECT save_version INTO v FROM public.player_saves WHERE user_id=u;
    EXECUTE 'SET LOCAL ROLE authenticated';
    r := public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,v,'[]'::jsonb);
    EXECUTE 'RESET ROLE';
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '700 seconds' WHERE run_id=(r->>'run_id')::uuid;
    EXECUTE 'SET LOCAL ROLE authenticated';
    f := public.aiu_run_finish_v2((r->>'run_id')::uuid,(r->>'save_version')::bigint,600,1200,3,true,20,999999,0);
    e := 'NOT BLOCKED'; RAISE EXCEPTION '__undo__';
  EXCEPTION WHEN OTHERS THEN IF SQLERRM <> '__undo__' THEN e := SQLERRM; END IF; EXECUTE 'RESET ROLE'; END;
  INSERT INTO t_v1(k,ok,d) VALUES ('93 상한 초과 보고 거부', e = 'Run credit input limit exceeded', e);
END $t$;
SELECT count(*) total, count(*) FILTER (WHERE ok) passed,
  coalesce(string_agg(k||': '||coalesce(d,''),' | ') FILTER (WHERE NOT ok),'없음') failed,
  (SELECT string_agg(k||' '||d, ' | ') FROM (SELECT k,d FROM t_v1 WHERE k IN ('campaign 0/0','endless 4/2','rush 2/1','exploration 4/2','92 정산 중복 요청 1회만 지급','91 없는 구역 20 차단','campaign 19/2','endless 19/2')) x) samples
FROM t_v1;
ROLLBACK;
