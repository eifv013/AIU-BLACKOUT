-- =====================================================================
-- 20F-5E-2B_GROWTH_REQUEST_RECOVERY_VALIDATION
-- 20F-5E-2에서 설치한 연구·성장 요청 복구 RPC를 실제 인증 권한으로 검증한다.
-- 테스터 계정(81308423-…)에서 실행하며, 마지막에 ROLLBACK 하므로
-- 저장 데이터·재화·영수증은 하나도 남지 않는다.
--
-- 시나리오
--   A. 연구소 status 요청 → 같은 요청 재전송 → 중복 응답, 버전 그대로
--   B. 같은 요청 번호로 다른 내용 → 'Request already used'
--   C. 옛 버전으로 새 요청 → 'Save version conflict', 영수증 없음
--   D. 성장(본부 슬롯 확장) 임시 조건에서 실제 처리 → 재화 1회만 차감
--   E. 같은 성장 요청 재전송 → 중복 응답, 재화 추가 차감 없음
--   F. 실패한 성장 요청 → 영수증 없음
--   G. 권한(익명 차단, 영수증 직접 조회 차단)
-- =====================================================================

BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '120s';

CREATE TEMP TABLE aiu_5e2_results (
    test_name text PRIMARY KEY,
    passed    boolean NOT NULL
) ON COMMIT DROP;


-- 실패를 기대하는 호출 도우미: 기대한 메시지면 true, 아니면 예외 그대로 전달
CREATE FUNCTION pg_temp.aiu_5e2_expect_error(p_sql text, p_message text)
RETURNS boolean
LANGUAGE plpgsql
AS $fn$
BEGIN
    BEGIN
        EXECUTE p_sql;
    EXCEPTION WHEN OTHERS THEN
        IF SQLERRM = p_message THEN
            RETURN true;
        END IF;
        RAISE;
    END;
    RAISE EXCEPTION 'Expected rejection missing: %', p_message;
END;
$fn$;


DO $test$
DECLARE
    u uuid := '81308423-fc15-4417-be58-f4c2525b091e';

    s       public.player_saves%ROWTYPE;
    d       jsonb;
    a       jsonb;
    b       jsonb;
    v       bigint;
    v0      bigint;
    credits0 bigint;
    core0    bigint;

    research_request uuid := gen_random_uuid();
    dev_request      uuid := gen_random_uuid();
    fail_request     uuid := gen_random_uuid();

    checks jsonb := '{}'::jsonb;
BEGIN
    -- 01. 테스터 계정·전투 대기 상태 확인
    IF public.aiu_get_account_role(u) IS DISTINCT FROM 'tester' THEN
        RAISE EXCEPTION 'Tester account required';
    END IF;
    PERFORM public.aiu_require_combat_idle(u);

    SELECT * INTO STRICT s FROM public.player_saves WHERE user_id = u FOR UPDATE;
    v0 := s.save_version;

    -- 인증 사용자로 전환
    PERFORM set_config('request.jwt.claim.sub', u::text, true);
    PERFORM set_config('request.jwt.claims',
        jsonb_build_object('sub', u, 'role', 'authenticated', 'aal', 'aal1')::text, true);

    -- A. 연구소 status 요청과 재전송
    EXECUTE 'SET LOCAL ROLE authenticated';
    a := public.aiu_research_request(research_request, v0, 'status');
    b := public.aiu_research_request(research_request, v0, 'status');
    EXECUTE 'RESET ROLE';

    checks := checks || jsonb_build_object(
        'a1_research_first_success',     a->>'duplicate' = 'false' AND (a->>'save_version')::bigint = v0 + 1,
        'a2_research_replay_duplicate',  b->>'duplicate' = 'true',
        'a3_research_replay_same_version', b->'save_version' = a->'save_version',
        'a4_research_replay_result_version', b->'result_version' = a->'save_version',
        'a5_research_replay_current_save', b->'save_data' = a->'save_data'
    );
    v := (a->>'save_version')::bigint;

    -- B. 같은 번호 + 다른 내용
    EXECUTE 'SET LOCAL ROLE authenticated';
    checks := checks || jsonb_build_object(
        'b1_payload_mismatch_rejected',
        pg_temp.aiu_5e2_expect_error(
            format('SELECT public.aiu_research_request(%L, %s, %L)', research_request, v0, 'credit'),
            'Request already used'),
        'b2_cross_rpc_reuse_rejected',
        pg_temp.aiu_5e2_expect_error(
            format('SELECT public.aiu_development_request(%L, %s, %L, %L)', research_request, v0, 'unlock', 'hq'),
            'Request already used'),
    -- C. 옛 버전 + 새 번호
        'c1_stale_version_rejected',
        pg_temp.aiu_5e2_expect_error(
            format('SELECT public.aiu_research_request(%L, %s, %L)', gen_random_uuid(), v0, 'status'),
            'Save version conflict')
    );
    EXECUTE 'RESET ROLE';

    -- D. 성장 처리용 임시 조건 (롤백됨)
    --    본부 슬롯 1칸, 9구역 해금, 충분한 크레딧·잔류 코어
    SELECT * INTO STRICT s FROM public.player_saves WHERE user_id = u;
    d := s.save_data;
    d := jsonb_set(d, '{profile,credits}', '100000'::jsonb);
    d := jsonb_set(d, '{progression,residualCore}', '1000'::jsonb);
    d := jsonb_set(d, '{progression,sectorUnlocked}', '9'::jsonb);
    d := jsonb_set(d, '{progression,development}',
            coalesce(d#>'{progression,development}', '{}'::jsonb)
            || jsonb_build_object('slots',
                   coalesce(d#>'{progression,development,slots}', '{}'::jsonb)
                   || '{"hq":1}'::jsonb));
    UPDATE public.player_saves SET save_data = d WHERE user_id = u RETURNING save_version INTO v;

    EXECUTE 'SET LOCAL ROLE authenticated';
    a := public.aiu_development_request(dev_request, v, 'unlock', 'hq');
    b := public.aiu_development_request(dev_request, v, 'unlock', 'hq');
    EXECUTE 'RESET ROLE';

    checks := checks || jsonb_build_object(
        'd1_development_first_success',  a->>'duplicate' = 'false' AND (a->>'save_version')::bigint = v + 1,
        'd2_development_slot_expanded',  a#>>'{save_data,progression,development,slots,hq}' = '2',
        'd3_development_credit_charged_once', a#>>'{save_data,profile,credits}' = '90000',
        'd4_development_core_charged_once',   a#>>'{save_data,progression,residualCore}' = '980',
        'e1_development_replay_duplicate', b->>'duplicate' = 'true',
        'e2_development_replay_no_extra_charge',
            b#>>'{save_data,profile,credits}' = '90000'
            AND b#>>'{save_data,progression,residualCore}' = '980',
        'e3_development_replay_same_version', b->'save_version' = a->'save_version'
    );
    v := (a->>'save_version')::bigint;

    -- F. 실패한 성장 요청은 영수증을 남기지 않음
    EXECUTE 'SET LOCAL ROLE authenticated';
    checks := checks || jsonb_build_object(
        'f1_invalid_action_rejected',
        pg_temp.aiu_5e2_expect_error(
            format('SELECT public.aiu_development_request(%L, %s, %L, %L)', fail_request, v, 'explode', 'hq'),
            'Invalid action')
    );
    EXECUTE 'RESET ROLE';

    checks := checks || jsonb_build_object(
        'f2_failed_request_no_receipt',
        NOT EXISTS (SELECT 1 FROM public.aiu_growth_request_receipts
                    WHERE user_id = u AND request_id = fail_request),
        'f3_success_receipts_written',
        (SELECT count(*) FROM public.aiu_growth_request_receipts
          WHERE user_id = u AND request_id IN (research_request, dev_request)) = 2,
    -- G. 권한
        'g1_research_anonymous_blocked',
        NOT has_function_privilege('anon',
            'public.aiu_research_request(uuid,bigint,text,text,integer,integer)', 'EXECUTE'),
        'g2_development_anonymous_blocked',
        NOT has_function_privilege('anon',
            'public.aiu_development_request(uuid,bigint,text,text,text,text,text)', 'EXECUTE'),
        'g3_receipts_direct_read_blocked',
        NOT has_table_privilege('authenticated', 'public.aiu_growth_request_receipts', 'SELECT'),
        'g4_replay_helper_internal_only',
        NOT has_function_privilege('authenticated',
            'public.aiu_growth_request_replay(uuid,uuid,text,jsonb)', 'EXECUTE')
    );

    INSERT INTO pg_temp.aiu_5e2_results (test_name, passed)
    SELECT key, value = 'true'::jsonb FROM jsonb_each(checks);
END;
$test$;


-- 결과 보고 (이 다음 ROLLBACK으로 모든 테스트 흔적 제거)
SELECT
    count(*)                              AS total_tests,
    count(*) FILTER (WHERE passed)        AS passed_tests,
    count(*) FILTER (WHERE NOT passed)    AS failed_tests,
    coalesce(string_agg(test_name, ', ') FILTER (WHERE NOT passed), '없음') AS failed_names
FROM pg_temp.aiu_5e2_results;

ROLLBACK;
