-- =====================================================================
-- 30S-H2_FIELD_SUPPLY_VALIDATION  (검증 전용, 마지막에 ROLLBACK → 데이터 남지 않음)
-- 현장 보급관 서버 거래: 정상 구매, 중복·변조·역행·다른 계정·잔액 초과 차단, 저장·정산 무간섭, 탈퇴 삭제
-- =====================================================================
BEGIN;
SET LOCAL statement_timeout = '120s';
CREATE TEMP TABLE t_s (n serial, k text, ok boolean, d text) ON COMMIT DROP;
CREATE FUNCTION pg_temp.t_call(p_user uuid, p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $f$
DECLARE v jsonb;
BEGIN
    PERFORM set_config('request.jwt.claim.sub', coalesce(p_user::text, ''), true);
    EXECUTE 'SET LOCAL ROLE ' || CASE WHEN p_user IS NULL THEN 'anon' ELSE 'authenticated' END;
    EXECUTE p_sql INTO v; EXECUTE 'RESET ROLE';
    RETURN coalesce(v, 'null'::jsonb);
EXCEPTION WHEN OTHERS THEN EXECUTE 'RESET ROLE'; RETURN jsonb_build_object('error', SQLERRM);
END $f$;

DO $t$
#variable_conflict use_variable
DECLARE
    a uuid := gen_random_uuid(); b uuid := gen_random_uuid();
    v bigint; run uuid; run2 uuid; j jsonb; req uuid := gen_random_uuid(); s0 jsonb; sv0 bigint;
    good jsonb := '{"profile":{"credits":1000,"damage":0,"health":0,"speed":0,"clears":0},"progression":{"owned":["nightfall"],"researchJobs":[],"records":[],"sectorUnlocked":19,"agentClears":{"nightfall":{"0:0":true}}}}';
    buy text := 'SELECT public.aiu_field_supply_purchase(%L,%L,%L,%s,%s,%s,%s,%s,%s)';
BEGIN
    INSERT INTO auth.users(id,aud,role,email) VALUES (a,'authenticated','authenticated','fs-a-'||a||'@invalid.test'),(b,'authenticated','authenticated','fs-b-'||b||'@invalid.test');
    INSERT INTO public.aiu_account_roles(user_id,role,ranking_excluded,ranking_exclusion_reason,ranking_excluded_at)
    VALUES (a,'player',true,'TEST_ACCOUNT',now()),(b,'player',true,'TEST_ACCOUNT',now()) ON CONFLICT (user_id) DO NOTHING;
    INSERT INTO public.player_saves(user_id,save_data,game_version) VALUES (a,good,'3.4.3.1'),(b,good,'3.4.3.1');
    UPDATE public.aiu_combat_rollout_control SET enabled = true WHERE id = 1;
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    PERFORM pg_temp.t_call(a, format('SELECT public.aiu_activate_my_combat_server(%L,%s)','4.1.0',v));
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = b;
    PERFORM pg_temp.t_call(b, format('SELECT public.aiu_activate_my_combat_server(%L,%s)','4.1.0',v));
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,%s,'[]')$q$, v));
    run := (j->>'run_id')::uuid;
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '400 seconds' WHERE run_id = run;
    SELECT save_data, save_version INTO s0, sv0 FROM public.player_saves WHERE user_id = a;

    -- 정상 구매: 처치 900, 보스 1 → 상한 (7200+100)/90 + 16 = 97장
    j := pg_temp.t_call(a, format(buy, run, req, 'fire', 60, 360, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('01 정상 구매 (화력 지원 35장, 잔액 25)', j->>'success'='true' AND j->>'balance'='25' AND j->>'spent'='35', j::text);
    j := pg_temp.t_call(a, format(buy, run, req, 'fire', 60, 360, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('02 같은 요청 재전송: 중복 응답, 기록 1건', j->>'duplicate'='true' AND (SELECT count(*) FROM public.aiu_field_supply_purchases WHERE run_id=run)=1, j::text);
    j := pg_temp.t_call(a, format(buy, run, req, 'med', 60, 360, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('03 같은 요청 ID로 다른 상품: 거부', j->>'error' LIKE '%payload mismatch%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'fire', 60, 360, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('04 같은 상품 새 요청: 1/1 초과 거부', j->>'error' LIKE '%already purchased%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'plating', 60, 360, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('05 잔액 부족 (25장 < 30장): 거부', j->>'error' LIKE '%Insufficient%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 999, 360, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('06 보유 보급권 부풀리기 (999장 > 상한 97장): 거부', j->>'error' LIKE '%balance rejected%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 60, 5000, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('07 서버 시간보다 긴 전투 시간: 거부', j->>'error' LIKE '%progress rejected%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 60, 360, 900, 4, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('08 보스 수 상한 초과: 거부', j->>'error' LIKE '%progress rejected%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 60, 360, 900, 1, 15, 99999999));
    INSERT INTO t_s(k,ok,d) VALUES ('09 정산 크레딧 상한 초과: 거부', j->>'error' LIKE '%progress rejected%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 60, 360, 500, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('10 이전 구매보다 처치 수 감소: 거부', j->>'error' LIKE '%regression%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 50, 360, 900, 1, 15, 200));
    INSERT INTO t_s(k,ok,d) VALUES ('11 이전 구매보다 보유 보급권 주장값 감소: 거부', j->>'error' LIKE '%regression%', j::text);
    PERFORM pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,380,1000,1,16,220,0)', run));
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 60, 370, 950, 1, 16, 220));
    INSERT INTO t_s(k,ok,d) VALUES ('12 30R 체크포인트보다 진행 값 감소: 거부', j->>'error' LIKE '%regression%', j::text);
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'snack', 60, 390, 1000, 1, 16, 220));
    INSERT INTO t_s(k,ok,d) VALUES ('13 없는 상품: 거부', j->>'error' LIKE '%Unknown field supply offer%', j::text);
    j := pg_temp.t_call(b, format(buy, run, gen_random_uuid(), 'med', 60, 390, 1000, 1, 16, 220));
    INSERT INTO t_s(k,ok,d) VALUES ('14 다른 계정이 남의 작전으로 구매: 거부', j->>'error' LIKE '%not found%', j::text);
    j := pg_temp.t_call(b, format('SELECT public.aiu_field_supply_status(%L)', run));
    INSERT INTO t_s(k,ok,d) VALUES ('15 다른 계정이 남의 구매 기록 조회: 거부', j->>'error' LIKE '%not found%', j::text);
    j := pg_temp.t_call(NULL, format(buy, run, gen_random_uuid(), 'med', 60, 390, 1000, 1, 16, 220));
    INSERT INTO t_s(k,ok,d) VALUES ('16 비로그인(anon) 호출: 권한 없음', j->>'error' LIKE '%permission denied%', j::text);
    j := pg_temp.t_call(a, 'SELECT to_jsonb(count(*)) FROM public.aiu_field_supply_purchases');
    INSERT INTO t_s(k,ok,d) VALUES ('17 플레이어가 장부 표 직접 읽기: 권한 없음', j->>'error' LIKE '%permission denied%', j::text);
    BEGIN UPDATE public.aiu_field_supply_purchases SET price = 1 WHERE run_id = run;
        INSERT INTO t_s(k,ok,d) VALUES ('18 장부 수정 차단', false, NULL);
    EXCEPTION WHEN OTHERS THEN INSERT INTO t_s(k,ok,d) VALUES ('18 장부 수정 차단', SQLERRM LIKE '%immutable%', SQLERRM); END;
    BEGIN DELETE FROM public.aiu_field_supply_purchases WHERE run_id = run;
        INSERT INTO t_s(k,ok,d) VALUES ('19 장부 삭제 차단 (환불 악용 방지)', false, NULL);
    EXCEPTION WHEN OTHERS THEN INSERT INTO t_s(k,ok,d) VALUES ('19 장부 삭제 차단 (환불 악용 방지)', SQLERRM LIKE '%immutable%', SQLERRM); END;

    -- 나머지 7종 모두 구매 (보유 주장 172장, 처치 2000 → 상한 (16000+100)/90+16 = 194장)
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '600 seconds' WHERE run_id = run;
    FOR j IN SELECT pg_temp.t_call(a, format(buy, run, gen_random_uuid(), o, 172, 500, 2000, 1, 20, 300))
             FROM unnest(ARRAY['med','drone','cell','ration','boost','intel','plating']) AS o LOOP
        IF j ? 'error' THEN INSERT INTO t_s(k,ok,d) VALUES ('20 나머지 7종 구매', false, j::text); END IF;
    END LOOP;
    j := pg_temp.t_call(a, format('SELECT public.aiu_field_supply_status(%L)', run));
    INSERT INTO t_s(k,ok,d) VALUES ('20 8종 전부 구매: 사용 172장, 장부 8건, 잔액 0',
        j->>'spent'='172' AND jsonb_array_length(j->'bought')=8 AND (SELECT count(*) FROM public.aiu_field_supply_purchases WHERE run_id=run)=8
        AND (SELECT max(spent_after) FROM public.aiu_field_supply_purchases WHERE run_id=run)=172, j::text);
    INSERT INTO t_s(k,ok,d) VALUES ('21 상태 조회로 재접속 복원 가능 (구매 목록, 사용액, 상품 가격)',
        j->>'open'='true' AND jsonb_array_length(j->'offers')=8 AND j->>'claimed_earned'='172', NULL);
    INSERT INTO t_s(k,ok,d) VALUES ('22 계정 저장(재화·저장 버전) 변화 없음',
        (SELECT save_data FROM public.player_saves WHERE user_id=a) = s0 AND (SELECT save_version FROM public.player_saves WHERE user_id=a) = sv0, NULL);

    DECLARE c uuid := gen_random_uuid(); BEGIN
        INSERT INTO auth.users(id,aud,role,email) VALUES (c,'authenticated','authenticated','fs-c-'||c||'@invalid.test');
        j := pg_temp.t_call(c, format(buy, run, gen_random_uuid(), 'med', 172, 500, 2000, 1, 20, 300));
        INSERT INTO t_s(k,ok,d) VALUES ('22b 서버 전환 안 된 계정: 거부', j->>'error' LIKE '%not activated%', j::text);
    END;

    -- 구매 뒤 정상 정산 (정산 경로 무간섭)
    j := pg_temp.t_call(a, format('SELECT public.aiu_run_finish_v2(%L,%s,600,1200,3,true,20,300,0)', run, sv0));
    INSERT INTO t_s(k,ok,d) VALUES ('23 구매한 작전도 정상 승리 정산', j->>'settled'='true', coalesce(j->>'error', (j->'rewards')::text, ''));
    j := pg_temp.t_call(a, format(buy, run, gen_random_uuid(), 'med', 172, 600, 2000, 1, 20, 300));
    INSERT INTO t_s(k,ok,d) VALUES ('24 끝난 작전에서 구매: 거부', j->>'error' LIKE '%not open%' OR j->>'error' LIKE '%already%', j::text);

    -- 복귀 정산과 함께
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,%s,'[]')$q$, v));
    run2 := (j->>'run_id')::uuid;
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '300 seconds' WHERE run_id = run2;
    PERFORM pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,200,400,1,10,150,0)', run2));
    j := pg_temp.t_call(a, format(buy, run2, gen_random_uuid(), 'med', 30, 210, 420, 1, 10, 150));
    INSERT INTO t_s(k,ok,d) VALUES ('25 체크포인트 이후 구매 정상', j->>'success'='true', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run2, v));
    INSERT INTO t_s(k,ok,d) VALUES ('26 구매한 작전의 중간 복귀 정산 정상 (30R 호환)', j->>'settled'='true' AND j->>'recovered'='true', coalesce(j->>'error',''));

    INSERT INTO t_s(k,ok,d) VALUES ('27 구매 함수가 전투와 같은 계정 잠금(401) 사용',
        pg_get_functiondef('public.aiu_field_supply_purchase(uuid,uuid,text,integer,integer,integer,integer,integer,bigint)'::regprocedure) LIKE '%hashtextextended(u::text, 401)%', NULL);

    DELETE FROM auth.users WHERE id = a;
    INSERT INTO t_s(k,ok,d) VALUES ('28 계정 삭제 시 구매 장부 0', NOT EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases WHERE user_id = a), NULL);
END $t$;

SELECT count(*) AS total, count(*) FILTER (WHERE ok) AS passed,
       coalesce(string_agg(k || ' → ' || coalesce(d, ''), ' | ') FILTER (WHERE NOT ok), '없음') AS failed
FROM t_s;
ROLLBACK;
