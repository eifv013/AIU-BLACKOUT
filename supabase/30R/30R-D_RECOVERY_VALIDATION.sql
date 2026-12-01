-- =====================================================================
-- 30R-D_RECOVERY_VALIDATION  (검증 전용, 마지막에 ROLLBACK → 데이터 남지 않음)
-- 체크포인트, 이어하기, 중간 복귀 정산의 정상 동작과 공격 차단을 확인한다.
-- =====================================================================
BEGIN;
SET LOCAL statement_timeout = '120s';
CREATE TEMP TABLE t_r (n serial, k text, ok boolean, d text) ON COMMIT DROP;

-- 지정한 계정으로 RPC를 호출하고 결과 또는 오류 문구를 돌려준다
CREATE FUNCTION pg_temp.t_call(p_user uuid, p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $f$
DECLARE v jsonb;
BEGIN
    PERFORM set_config('request.jwt.claim.sub', p_user::text, true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    EXECUTE p_sql INTO v;
    EXECUTE 'RESET ROLE';
    RETURN coalesce(v, 'null'::jsonb);
EXCEPTION WHEN OTHERS THEN
    EXECUTE 'RESET ROLE';
    RETURN jsonb_build_object('error', SQLERRM);
END $f$;

DO $t$
#variable_conflict use_variable
DECLARE
    a uuid := gen_random_uuid();   -- 테스트 계정 A
    b uuid := gen_random_uuid();   -- 다른 계정 B
    v bigint; src bigint; run uuid; run2 uuid; run3 uuid; run4 uuid;
    j jsonb; c0 bigint; c1 bigint; c2 bigint; st jsonb;
    good jsonb := '{"profile":{"credits":1000,"damage":0,"health":0,"speed":0,"clears":0},"progression":{"owned":["nightfall"],"researchJobs":[],"records":[],"sectorUnlocked":19,"shop":{"stock":{"heal":3,"ammo":2}},"agentClears":{"nightfall":{"0:0":true}}}}';
    cp text;
BEGIN
    -- 준비: 계정 2개, 서버 방식 전환
    INSERT INTO auth.users(id,aud,role,email) VALUES (a,'authenticated','authenticated','r-a-'||a||'@invalid.test'), (b,'authenticated','authenticated','r-b-'||b||'@invalid.test');
    INSERT INTO public.aiu_account_roles(user_id,role,ranking_excluded,ranking_exclusion_reason,ranking_excluded_at)
    VALUES (a,'player',true,'TEST_ACCOUNT',now()), (b,'player',true,'TEST_ACCOUNT',now()) ON CONFLICT (user_id) DO NOTHING;
    INSERT INTO public.player_saves(user_id,save_data,game_version) VALUES (a,good,'3.4.3.1'), (b,good,'3.4.3.1');
    UPDATE public.aiu_combat_rollout_control SET enabled = true WHERE id = 1;
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format('SELECT public.aiu_activate_my_combat_server(%L,%s)', '4.1.0', v));
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = b;
    PERFORM pg_temp.t_call(b, format('SELECT public.aiu_activate_my_combat_server(%L,%s)', '4.1.0', v));

    -- 01 출격 (보급품 heal 1개 소모)
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,%s,'["heal"]')$q$, v));
    run := (j->>'run_id')::uuid; src := (j->>'combat_save_version')::bigint;
    INSERT INTO t_r(k,ok,d) VALUES ('01 출격, 보급품 heal 3→2',
        run IS NOT NULL AND (SELECT save_data#>>'{progression,shop,stock,heal}' FROM public.player_saves WHERE user_id=a) = '2', j->>'error');
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '400 seconds' WHERE run_id = run;

    -- 02 상태 조회: 진행 중, 이어하기 가능, 체크포인트 없음
    st := pg_temp.t_call(a, 'SELECT public.aiu_my_combat_transaction_status()');
    INSERT INTO t_r(k,ok,d) VALUES ('02 상태: 이어하기 가능, 복귀 정산 아직 불가',
        st->>'resumable'='true' AND st->>'recovery_available'='false' AND st#>>'{run,next_seq}'='1' AND st#>>'{run,epoch}'='0', st::text);

    -- 03 체크포인트 1
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,120,200,0,5,100,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('03 체크포인트 1 저장', j->>'duplicate'='false' AND j#>>'{checkpoint,seq}'='1', j::text);

    -- 04 같은 순번, 같은 값 재전송 → 중복 응답
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,120,200,0,5,100,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('04 같은 체크포인트 재전송은 중복 응답', j->>'duplicate'='true', j::text);

    -- 05 같은 순번, 다른 값 → 거부
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,120,999,0,5,100,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('05 같은 순번 값 바꿔치기 거부', j->>'error' LIKE '%sequence conflict%', j::text);

    -- 06 순번 건너뛰기 → 거부
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,3,200,300,0,6,150,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('06 순번 건너뛰기 거부', j->>'error' LIKE '%sequence gap%', j::text);

    -- 07 역행: 시간 감소 / 처치 감소 / 크레딧 감소 → 거부
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,100,300,0,6,150,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('07 역행: 시간 감소 거부', j->>'error' LIKE '%regression%', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,200,150,0,6,150,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('08 역행: 처치 수 감소 거부', j->>'error' LIKE '%regression%', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,200,300,0,6,50,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('09 역행: 크레딧 감소 거부', j->>'error' LIKE '%regression%', j::text);

    -- 10~14 변조
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,5000,300,0,6,150,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('10 변조: 서버 시간보다 긴 전투 시간 거부', j->>'error' LIKE '%exceeds server time%', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,200,999999,0,6,150,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('11 변조: 불가능한 처치 수 거부', j->>'error' LIKE '%values rejected%', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,200,300,4,6,150,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('12 변조: 보스 수 상한 초과 거부', j->>'error' LIKE '%values rejected%', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,200,300,0,6,99999999,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('13 변조: 크레딧 상한 초과 거부', j->>'error' LIKE '%values rejected%', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,200,300,0,6,150,2)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('14 변조: 보스보다 많은 추가 코어 거부', j->>'error' LIKE '%Invalid checkpoint%', j::text);

    -- 15~19 다른 계정 접근
    j := pg_temp.t_call(b, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,200,300,0,6,150,0)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('15 다른 계정: 체크포인트 저장 거부', j->>'error' LIKE '%not found%', j::text);
    j := pg_temp.t_call(b, format('SELECT public.aiu_combat_checkpoint_latest(%L)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('16 다른 계정: 체크포인트 조회 거부', j->>'error' LIKE '%not found%', j::text);
    j := pg_temp.t_call(b, format('SELECT public.aiu_combat_resume(%L)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('17 다른 계정: 이어하기 거부', j->>'error' LIKE '%not found%', j::text);
    j := pg_temp.t_call(b, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run, src));
    INSERT INTO t_r(k,ok,d) VALUES ('18 다른 계정: 복귀 정산 거부', j->>'error' LIKE '%not found%', j::text);
    j := pg_temp.t_call(a, 'SELECT to_jsonb(count(*)) FROM public.aiu_combat_checkpoints');
    INSERT INTO t_r(k,ok,d) VALUES ('19 플레이어는 체크포인트 표를 직접 못 읽음', j->>'error' LIKE '%permission denied%', j::text);

    -- 20 체크포인트 2 (정상)
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,300,500,1,10,300,1)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('20 체크포인트 2 저장', j->>'duplicate'='false', j::text);

    -- 21 이어하기: 세션 1, 다음 순번 3, 보급품 재소모 없음
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_resume(%L)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('21 같은 작전 ID로 이어하기',
        j->>'resumed'='true' AND j->>'epoch'='1' AND j->>'next_seq'='3' AND j#>>'{checkpoint,seq}'='2'
        AND j#>>'{supplies,heal}'='1' AND j->>'source_save_version'=src::text, j::text);
    INSERT INTO t_r(k,ok,d) VALUES ('22 이어하기 후 보급품 그대로 (heal 2)',
        (SELECT save_data#>>'{progression,shop,stock,heal}' FROM public.player_saves WHERE user_id=a) = '2', NULL);

    -- 23 이전 기기(세션 0)의 저장 → 거부
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,3,330,550,1,11,320,1)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('23 이어하기 전 기기의 저장 거부', j->>'error' LIKE '%superseded%', j::text);

    -- 24 새 세션으로 체크포인트 3
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,1,3,360,600,2,12,350,1)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('24 새 세션으로 체크포인트 3 저장', j->>'duplicate'='false', j::text);

    -- 25 이어하기 2번 더 → 보급품, 저장 버전 그대로
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    PERFORM pg_temp.t_call(a, format('SELECT public.aiu_combat_resume(%L)', run));
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_resume(%L)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('25 이어하기 반복: 보급품, 저장 버전 변화 없음',
        j->>'epoch'='3' AND (SELECT save_data#>>'{progression,shop,stock,heal}' FROM public.player_saves WHERE user_id=a) = '2'
        AND (SELECT save_version FROM public.player_saves WHERE user_id=a) = v, j::text);

    -- 26 진행 중 새 출격 시도 → 거부, 보급품 소모 없음
    j := pg_temp.t_call(a, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,%s,'["ammo"]')$q$, v));
    INSERT INTO t_r(k,ok,d) VALUES ('26 진행 중 새 출격 거부, ammo 그대로',
        j ? 'error' AND (SELECT save_data#>>'{progression,shop,stock,ammo}' FROM public.player_saves WHERE user_id=a) = '2', j::text);

    -- 27~29 저장된 기록 직접 변조
    BEGIN UPDATE public.aiu_combat_checkpoints SET run_credits = 99999 WHERE run_id = run;
        INSERT INTO t_r(k,ok,d) VALUES ('27 체크포인트 수정 차단', false, NULL);
    EXCEPTION WHEN OTHERS THEN INSERT INTO t_r(k,ok,d) VALUES ('27 체크포인트 수정 차단', SQLERRM LIKE '%immutable%', SQLERRM); END;
    BEGIN DELETE FROM public.aiu_combat_checkpoints WHERE run_id = run;
        INSERT INTO t_r(k,ok,d) VALUES ('28 체크포인트 삭제 차단', false, NULL);
    EXCEPTION WHEN OTHERS THEN INSERT INTO t_r(k,ok,d) VALUES ('28 체크포인트 삭제 차단', SQLERRM LIKE '%immutable%', SQLERRM); END;
    BEGIN UPDATE public.aiu_combat_run_sessions SET epoch = 0 WHERE run_id = run;
        INSERT INTO t_r(k,ok,d) VALUES ('29 세션 번호 되돌리기 차단', false, NULL);
    EXCEPTION WHEN OTHERS THEN INSERT INTO t_r(k,ok,d) VALUES ('29 세션 번호 되돌리기 차단', SQLERRM LIKE '%protected%', SQLERRM); END;

    -- 30 잘못된 저장 버전으로 복귀 정산 → 거부
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run, src + 5));
    INSERT INTO t_r(k,ok,d) VALUES ('30 저장 버전 다르면 복귀 정산 거부', j->>'error' LIKE '%version%', j::text);

    -- 31 복귀 정산: 마지막 체크포인트(3) 기준, 진행 보상만
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c0 FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run, src));
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c1 FROM public.player_saves WHERE user_id = a;
    -- 기대값: floor((350 + 600*0.18 + 360/20) * 1.0 * 1.0 * 1.0) = 476 (승리 보너스 50 없음)
    INSERT INTO t_r(k,ok,d) VALUES ('31 복귀 정산: 체크포인트 3 기준 크레딧 +476',
        j->>'settled'='true' AND j->>'recovered'='true' AND j#>>'{recovery,checkpoint,seq}'='3' AND c1 - c0 = 476,
        'credits +'||(c1-c0)||' '||coalesce(j->>'error', (j->'rewards')::text, ''));
    INSERT INTO t_r(k,ok,d) VALUES ('32 성공 보상 없음: 프리즘 0',
        (SELECT prisms FROM public.aiu_combat_settlement_receipts WHERE run_id = run) = 0, NULL);
    INSERT INTO t_r(k,ok,d) VALUES ('33 클리어, 최초 클리어 기록 없음',
        NOT EXISTS (SELECT 1 FROM public.aiu_combat_clear_receipts WHERE run_id = run), NULL);
    INSERT INTO t_r(k,ok,d) VALUES ('34 정산 영수증 1건, 규칙 버전 = 출격 당시',
        (SELECT count(*) FROM public.aiu_combat_settlement_receipts WHERE run_id = run) = 1
        AND (SELECT policy_version FROM public.aiu_combat_settlement_receipts WHERE run_id = run)
          = (SELECT policy_version FROM public.aiu_combat_run_snapshots WHERE run_id = run), NULL);

    -- 35 같은 복귀 정산 반복 → 재지급 없음
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run, src));
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c2 FROM public.player_saves WHERE user_id = a;
    INSERT INTO t_r(k,ok,d) VALUES ('35 복귀 정산 반복: 중복 응답, 재지급 없음', j->>'recovery_duplicate'='true' AND c2 = c1, j->>'error');

    -- 36 복귀 뒤 정상 종료(승리)로 다시 정산 시도 → 거부, 재지급 없음
    j := pg_temp.t_call(a, format('SELECT public.aiu_run_finish_v2(%L,%s,600,1200,3,true,20,500,0)', run, src));
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c2 FROM public.player_saves WHERE user_id = a;
    INSERT INTO t_r(k,ok,d) VALUES ('36 복귀 뒤 승리로 재정산 거부', j ? 'error' AND c2 = c1, j::text);

    -- 37~38 끝난 작전에 저장, 이어하기 → 거부
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,3,4,400,700,2,13,360,1)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('37 끝난 작전 체크포인트 거부', j->>'error' LIKE '%not open%', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_resume(%L)', run));
    INSERT INTO t_r(k,ok,d) VALUES ('38 끝난 작전 이어하기 거부', j->>'error' LIKE '%not open%', j::text);

    -- 39 체크포인트 없는 작전 복귀 → 포기 처리, 보상 0
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,%s,'[]')$q$, v));
    run2 := (j->>'run_id')::uuid;
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c0 FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run2, v));
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c1 FROM public.player_saves WHERE user_id = a;
    INSERT INTO t_r(k,ok,d) VALUES ('39 체크포인트 없으면 보상 0으로 종료',
        j->>'reason'='no_checkpoint' AND c1 = c0 AND (SELECT status FROM public.aiu_run_audit WHERE run_id=run2)='abandoned', j::text);
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run2, v));
    INSERT INTO t_r(k,ok,d) VALUES ('40 체크포인트 없는 복귀 반복: 중복 응답', j->>'recovery_duplicate'='true', j::text);

    -- 41 체크포인트가 있어도 정상 승리 종료는 그대로 (프리즘 1, 클리어 기록)
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,%s,'[]')$q$, v));
    run3 := (j->>'run_id')::uuid;
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '640 seconds' WHERE run_id = run3;
    PERFORM pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,300,600,1,10,200,0)', run3));
    j := pg_temp.t_call(a, format('SELECT public.aiu_run_finish_v2(%L,%s,600,1200,3,true,20,500,0)', run3, v));
    INSERT INTO t_r(k,ok,d) VALUES ('41 체크포인트 있는 작전도 정상 승리 정산 (프리즘 1, 클리어 기록)',
        j->>'settled'='true' AND (SELECT prisms FROM public.aiu_combat_settlement_receipts WHERE run_id=run3) = 1
        AND EXISTS (SELECT 1 FROM public.aiu_combat_clear_receipts WHERE run_id=run3), coalesce(j->>'error', (j->'rewards')::text, ''));
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run3, v));
    INSERT INTO t_r(k,ok,d) VALUES ('42 정상 종료된 작전은 복귀 정산 거부', j->>'error' LIKE '%not open%', j::text);

    -- 43 출격 뒤 보상 규칙이 바뀌어도 복귀 정산은 출격 당시 버전으로
    SELECT save_version INTO v FROM public.player_saves WHERE user_id = a;
    j := pg_temp.t_call(a, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall','campaign',0,0,%s,'[]')$q$, v));
    run4 := (j->>'run_id')::uuid;
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '300 seconds' WHERE run_id = run4;
    PERFORM pg_temp.t_call(a, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,200,300,1,8,150,0)', run4));
    UPDATE public.aiu_combat_reward_policy SET max_credits = max_credits + 1 WHERE operation='campaign' AND sector=0 AND difficulty=0;
    j := pg_temp.t_call(a, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run4, v));
    INSERT INTO t_r(k,ok,d) VALUES ('43 규칙 변경 후에도 출격 당시 버전으로 복귀 정산',
        j->>'settled'='true' AND (SELECT policy_version FROM public.aiu_combat_settlement_receipts WHERE run_id=run4)
          < (SELECT policy_version FROM public.aiu_combat_reward_policy WHERE operation='campaign' AND sector=0 AND difficulty=0),
        coalesce(j->>'error', j->>'policy_version'));

    -- 44 계정 삭제 → 체크포인트, 세션, 복귀 영수증 모두 삭제
    DELETE FROM auth.users WHERE id = a;
    INSERT INTO t_r(k,ok,d) VALUES ('44 계정 삭제 시 체크포인트, 세션, 복귀 영수증 0',
        NOT EXISTS (SELECT 1 FROM public.aiu_combat_checkpoints WHERE user_id = a)
        AND NOT EXISTS (SELECT 1 FROM public.aiu_combat_run_sessions WHERE user_id = a)
        AND NOT EXISTS (SELECT 1 FROM public.aiu_combat_recovery_receipts WHERE user_id = a)
        AND NOT EXISTS (SELECT 1 FROM public.player_saves WHERE user_id = a), NULL);
END $t$;

SELECT count(*) AS total, count(*) FILTER (WHERE ok) AS passed,
       coalesce(string_agg(k || ' → ' || coalesce(d, ''), ' | ') FILTER (WHERE NOT ok), '없음') AS failed
FROM t_r;
ROLLBACK;
