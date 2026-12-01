-- =====================================================================
-- 20F-5F-A_LEGACY_RPC_BYPASS_GUARD  (설치)
-- 서버 관리 계정(전투 서버 활성화 계정)이 기존 V1 RPC를 직접 호출해
-- V2 거래 복구 영수증을 건너뛰는 경로를 막는다.
--
-- 대상 V1: aiu_research_action, aiu_development_action, aiu_shop_purchase, aiu_claim_mission
--
-- 방식
--   - V1 권한은 그대로 둔다. 일반(레거시) 계정은 계속 V1을 써야 하기 때문.
--   - V1 본문의 'PERFORM public.aiu_require_combat_idle(u);' 바로 뒤에
--     aiu_require_v2_request_context(...) 한 줄을 끼운다.
--   - 이 검사는 활성화 계정일 때만 동작하며, 호출 스택(PG_CONTEXT)에
--     V2 실행기(aiu_execute_growth_request / aiu_execute_supply_mission_request)가
--     있을 때만 통과시킨다. 클라이언트는 호출 스택을 꾸밀 수 없다.
--   - 기존 V1 상점에 빠져 있던 운영 제어 검사(aiu_require_live_content('shop'))도 추가한다.
--   - 원본 함수 정의는 aiu_combat_function_backups(migration_key '20F-5F-A')에 보관한다.
-- 다시 실행해도 안전하다(이미 적용된 함수는 건너뜀).
-- =====================================================================

BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '120s';


-- 01. 보호 대상 파일럿 확인
DO $check$
DECLARE
    v_user uuid := '81308423-fc15-4417-be58-f4c2525b091e';
BEGIN
    IF public.aiu_get_account_role(v_user) IS DISTINCT FROM 'tester'
       OR (SELECT count(*) FROM public.aiu_combat_server_activation) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.aiu_combat_server_activation a WHERE a.user_id = v_user)
    THEN
        RAISE EXCEPTION 'Protected dedicated pilot required';
    END IF;

    PERFORM public.aiu_require_combat_idle(v_user);
END;
$check$;


-- 02. 원본 V1 함수 백업
INSERT INTO public.aiu_combat_function_backups (migration_key, function_signature, function_definition)
SELECT '20F-5F-A', p.oid::regprocedure::text, pg_get_functiondef(p.oid)
FROM pg_proc p
WHERE p.oid IN (
    'public.aiu_research_action(bigint,text,text,integer,integer)'::regprocedure,
    'public.aiu_development_action(bigint,text,text,text,text,text)'::regprocedure,
    'public.aiu_shop_purchase(bigint,text,uuid,text)'::regprocedure,
    'public.aiu_claim_mission(text,text,text,bigint)'::regprocedure
)
ON CONFLICT DO NOTHING;


-- 03. V2 경유 여부 검사 함수 (내부 전용)
CREATE OR REPLACE FUNCTION public.aiu_require_v2_request_context(p_kind text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
    v_stack text;
BEGIN
    -- 일반(레거시) 계정은 기존 V1 그대로 사용
    IF NOT public.aiu_combat_server_enabled() THEN
        RETURN;
    END IF;

    -- 활성화 계정: 이번 호출이 V2 실행기 안에서 일어났는지 호출 스택으로 확인
    GET DIAGNOSTICS v_stack = PG_CONTEXT;

    IF v_stack !~ 'function (public\.)?aiu_execute_(growth|supply_mission)_request\(' THEN
        RAISE EXCEPTION USING
            ERRCODE = 'P0001',
            MESSAGE = 'Server request recovery RPC required',
            DETAIL  = format('Use the V2 request RPC for %s on server-managed accounts', p_kind);
    END IF;
END;
$fn$;

REVOKE ALL ON FUNCTION public.aiu_require_v2_request_context(text) FROM PUBLIC, anon, authenticated;


-- 04. V1 함수에 검사 한 줄 삽입
DO $patch$
DECLARE
    v_target record;
    v_source text;
    v_patched text;
    v_anchor constant text := 'PERFORM public.aiu_require_combat_idle(u);';
    v_count integer;
BEGIN
    FOR v_target IN
        SELECT *
        FROM (VALUES
            ('public.aiu_research_action(bigint,text,text,integer,integer)', 'research',    false),
            ('public.aiu_development_action(bigint,text,text,text,text,text)', 'development', false),
            ('public.aiu_shop_purchase(bigint,text,uuid,text)',              'shop',        true),
            ('public.aiu_claim_mission(text,text,text,bigint)',              'mission',     false)
        ) AS x(signature, kind, add_live_guard)
    LOOP
        SELECT pg_get_functiondef(v_target.signature::regprocedure) INTO STRICT v_source;

        -- 이미 적용되었으면 건너뜀
        IF strpos(v_source, 'aiu_require_v2_request_context(') > 0 THEN
            CONTINUE;
        END IF;

        v_count := (length(v_source) - length(replace(v_source, v_anchor, ''))) / length(v_anchor);
        IF v_count <> 1 THEN
            RAISE EXCEPTION 'Unexpected anchor count in %: %', v_target.signature, v_count;
        END IF;

        v_patched := replace(
            v_source,
            v_anchor,
            v_anchor
            || E'\n    PERFORM public.aiu_require_v2_request_context(' || quote_literal(v_target.kind) || ');'
            || CASE WHEN v_target.add_live_guard
                    THEN E'\n    PERFORM public.aiu_require_live_content(''shop'');'
                    ELSE '' END
        );

        EXECUTE v_patched;
    END LOOP;
END;
$patch$;


-- 05. 설치 확인 (모두 TRUE여야 함)
WITH defs AS (
    SELECT
        pg_get_functiondef('public.aiu_research_action(bigint,text,text,integer,integer)'::regprocedure) AS research_src,
        pg_get_functiondef('public.aiu_development_action(bigint,text,text,text,text,text)'::regprocedure) AS development_src,
        pg_get_functiondef('public.aiu_shop_purchase(bigint,text,uuid,text)'::regprocedure) AS shop_src,
        pg_get_functiondef('public.aiu_claim_mission(text,text,text,bigint)'::regprocedure) AS mission_src
)
SELECT
    strpos(research_src,    'aiu_require_v2_request_context(''research'')')    > 0 AS research_guard_installed,
    strpos(development_src, 'aiu_require_v2_request_context(''development'')') > 0 AS development_guard_installed,
    strpos(shop_src,        'aiu_require_v2_request_context(''shop'')')        > 0 AS shop_guard_installed,
    strpos(mission_src,     'aiu_require_v2_request_context(''mission'')')     > 0 AS mission_guard_installed,
    strpos(shop_src,        'aiu_require_live_content(''shop'')')              > 0 AS shop_live_guard_installed,
    regexp_instr(research_src, 'aiu_require_combat_idle\(u\)') < regexp_instr(research_src, 'aiu_require_v2_request_context') AS research_guard_after_lock,
    regexp_instr(shop_src,     'aiu_require_combat_idle\(u\)') < regexp_instr(shop_src,     'aiu_require_v2_request_context') AS shop_guard_after_lock,
    has_function_privilege('authenticated', 'public.aiu_research_action(bigint,text,text,integer,integer)', 'EXECUTE')    AS legacy_research_preserved,
    has_function_privilege('authenticated', 'public.aiu_development_action(bigint,text,text,text,text,text)', 'EXECUTE') AS legacy_development_preserved,
    has_function_privilege('authenticated', 'public.aiu_shop_purchase(bigint,text,uuid,text)', 'EXECUTE')               AS legacy_shop_preserved,
    has_function_privilege('authenticated', 'public.aiu_claim_mission(text,text,text,bigint)', 'EXECUTE')               AS legacy_mission_preserved,
    NOT has_function_privilege('anon', 'public.aiu_research_action(bigint,text,text,integer,integer)', 'EXECUTE')        AS anonymous_still_blocked,
    NOT has_function_privilege('authenticated', 'public.aiu_require_v2_request_context(text)', 'EXECUTE')               AS guard_helper_internal_only,
    (SELECT count(*) FROM public.aiu_combat_function_backups WHERE migration_key = '20F-5F-A') = 4                     AS original_functions_backed_up
FROM defs;

COMMIT;
