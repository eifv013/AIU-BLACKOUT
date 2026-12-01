-- =====================================================================
-- 20F-5F-B_LEGACY_RPC_BYPASS_VALIDATION  (검증, 마지막에 ROLLBACK)
-- 20F-5F-A 설치 후 실제 인증 권한으로 확인한다.
--   A. 서버 관리 계정의 V1 직접 호출 4종 차단
--   B. 같은 계정의 V2 경로 4종 정상 처리 (연구, 보급, 임무, 성장)
--   C. 일반(레거시) 계정은 V1 그대로 통과, V1 상점은 운영 중지 시 차단
--   D. 권한
-- =====================================================================

BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '120s';

CREATE TEMP TABLE t_5f_result (test_name text PRIMARY KEY, passed boolean NOT NULL, detail text) ON COMMIT DROP;
GRANT ALL ON t_5f_result TO authenticated;

DO $test$
#variable_conflict use_variable
DECLARE
    v_user        uuid := '81308423-fc15-4417-be58-f4c2525b091e';
    v_legacy_user uuid := gen_random_uuid();   -- 활성화되지 않은 가상의 일반 계정
    v_save        public.player_saves%ROWTYPE;
    v_data        jsonb;
    v_version     bigint;
    v_result      jsonb;
    v_err         text;
    v_today       text := ((clock_timestamp() AT TIME ZONE 'Asia/Seoul')::date)::text;
    v_credits     bigint;
    v_guard_msg   constant text := 'Server request recovery RPC required';
BEGIN
    PERFORM public.aiu_require_combat_idle(v_user);
    SELECT * INTO STRICT v_save FROM public.player_saves s WHERE s.user_id = v_user FOR UPDATE;
    v_version := v_save.save_version;

    -- 테스트용 임시 조건 (롤백됨): 일일 임무 적 처치 달성, 본부 슬롯 확장 조건
    v_data := v_save.save_data;
    v_data := jsonb_set(v_data, '{progression,daily,id}', to_jsonb(v_today));
    v_data := jsonb_set(v_data, '{progression,daily,kills}', '300'::jsonb);
    v_data := jsonb_set(v_data, '{progression,daily,claims}', '{}'::jsonb);
    v_data := jsonb_set(v_data, '{progression,sectorUnlocked}', '9'::jsonb);
    UPDATE public.player_saves s SET save_data = v_data WHERE s.user_id = v_user RETURNING s.save_version INTO v_version;

    PERFORM set_config('request.jwt.claim.sub', v_user::text, true);
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_user, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    EXECUTE 'SET LOCAL ROLE authenticated';

    -- A. V1 직접 호출 차단 -----------------------------------------------
    BEGIN PERFORM public.aiu_research_action(v_version, 'status', NULL, NULL, NULL); v_err := 'NOT BLOCKED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    INSERT INTO t_5f_result VALUES ('a1_v1_research_blocked', v_err = v_guard_msg, v_err);

    BEGIN PERFORM public.aiu_development_action(v_version, 'unlock', 'hq', '', '', ''); v_err := 'NOT BLOCKED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    INSERT INTO t_5f_result VALUES ('a2_v1_development_blocked', v_err = v_guard_msg, v_err);

    BEGIN PERFORM public.aiu_shop_purchase(v_version, 'free', gen_random_uuid(), v_today); v_err := 'NOT BLOCKED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    INSERT INTO t_5f_result VALUES ('a3_v1_shop_blocked', v_err = v_guard_msg, v_err);

    BEGIN PERFORM public.aiu_claim_mission('daily', 'kills', v_today, v_version); v_err := 'NOT BLOCKED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    INSERT INTO t_5f_result VALUES ('a4_v1_mission_blocked', v_err = v_guard_msg, v_err);

    INSERT INTO t_5f_result VALUES ('a5_blocked_calls_no_mutation',
        (SELECT s.save_version FROM public.player_saves s WHERE s.user_id = v_user) = v_version, NULL);

    -- B. V2 경로 정상 처리 -------------------------------------------------
    v_result := public.aiu_research_action_v2(gen_random_uuid(), v_version, 'status', NULL, NULL, NULL);
    INSERT INTO t_5f_result VALUES ('b1_v2_research_ok',
        v_result->>'success' = 'true' AND (v_result->>'save_version')::bigint = v_version + 1, v_result->>'save_version');
    v_version := (v_result->>'save_version')::bigint;

    v_credits := (v_result#>>'{save_data,profile,credits}')::bigint;
    v_result := public.aiu_shop_purchase_v2(gen_random_uuid(), v_version, 'free', v_today);
    INSERT INTO t_5f_result VALUES ('b2_v2_shop_ok',
        v_result->>'success' = 'true' AND (v_result->>'save_version')::bigint = v_version + 1
        AND (v_result#>>'{save_data,profile,credits}')::bigint = v_credits + 100, v_result#>>'{save_data,profile,credits}');
    v_version := (v_result->>'save_version')::bigint;

    v_credits := (v_result#>>'{save_data,profile,credits}')::bigint;
    v_result := public.aiu_claim_mission_v2(gen_random_uuid(), v_version, 'daily', 'kills', v_today);
    INSERT INTO t_5f_result VALUES ('b3_v2_mission_ok',
        v_result->>'success' = 'true' AND (v_result->>'save_version')::bigint = v_version + 1
        AND (v_result#>>'{save_data,profile,credits}')::bigint = v_credits + 50, v_result#>>'{save_data,profile,credits}');
    v_version := (v_result->>'save_version')::bigint;

    v_result := public.aiu_development_action_v2(gen_random_uuid(), v_version, 'unlock', 'hq', '', '', '');
    INSERT INTO t_5f_result VALUES ('b4_v2_development_ok',
        v_result->>'success' = 'true' AND (v_result->>'save_version')::bigint = v_version + 1
        AND v_result#>>'{save_data,progression,development,slots,hq}' = '2', v_result#>>'{save_data,progression,development,slots}');
    v_version := (v_result->>'save_version')::bigint;

    EXECUTE 'RESET ROLE';

    -- C. 일반(레거시) 계정 --------------------------------------------------
    PERFORM set_config('request.jwt.claim.sub', v_legacy_user::text, true);
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_legacy_user, 'role', 'authenticated', 'aal', 'aal1')::text, true);

    BEGIN PERFORM public.aiu_require_v2_request_context('research'); v_err := 'PASSED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    INSERT INTO t_5f_result VALUES ('c1_legacy_guard_pass_through', v_err = 'PASSED', v_err);

    -- 저장 데이터가 없는 가상 계정이라 저장 조회 단계에서 멈추는 것이 정상(= 검사들은 통과)
    EXECUTE 'SET LOCAL ROLE authenticated';
    BEGIN PERFORM public.aiu_shop_purchase(0, 'free', gen_random_uuid(), v_today); v_err := 'COMPLETED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    EXECUTE 'RESET ROLE';
    INSERT INTO t_5f_result VALUES ('c2_legacy_v1_shop_not_guard_blocked', v_err IS DISTINCT FROM v_guard_msg AND v_err <> 'Content temporarily unavailable', v_err);

    UPDATE public.aiu_content_control c SET enabled = false WHERE c.content_key = 'shop';
    EXECUTE 'SET LOCAL ROLE authenticated';
    BEGIN PERFORM public.aiu_shop_purchase(0, 'free', gen_random_uuid(), v_today); v_err := 'COMPLETED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    EXECUTE 'RESET ROLE';
    INSERT INTO t_5f_result VALUES ('c3_legacy_v1_shop_live_guard', v_err = 'Content temporarily unavailable', v_err);

    -- D. 권한 ---------------------------------------------------------------
    INSERT INTO t_5f_result VALUES
        ('d1_guard_helper_internal_only', NOT has_function_privilege('authenticated', 'public.aiu_require_v2_request_context(text)', 'EXECUTE'), NULL),
        ('d2_legacy_rpcs_still_callable',
            has_function_privilege('authenticated', 'public.aiu_research_action(bigint,text,text,integer,integer)', 'EXECUTE')
            AND has_function_privilege('authenticated', 'public.aiu_development_action(bigint,text,text,text,text,text)', 'EXECUTE')
            AND has_function_privilege('authenticated', 'public.aiu_shop_purchase(bigint,text,uuid,text)', 'EXECUTE')
            AND has_function_privilege('authenticated', 'public.aiu_claim_mission(text,text,text,bigint)', 'EXECUTE'), NULL),
        ('d3_anonymous_blocked',
            NOT has_function_privilege('anon', 'public.aiu_research_action_v2(uuid,bigint,text,text,integer,integer)', 'EXECUTE')
            AND NOT has_function_privilege('anon', 'public.aiu_shop_purchase(bigint,text,uuid,text)', 'EXECUTE'), NULL);
END;
$test$;

SELECT count(*) AS total_tests,
       count(*) FILTER (WHERE passed) AS passed_tests,
       count(*) FILTER (WHERE NOT passed) AS failed_tests,
       jsonb_object_agg(test_name, CASE WHEN passed THEN 'PASS' ELSE 'FAIL: ' || coalesce(detail, '') END) AS details
FROM t_5f_result;

ROLLBACK;
