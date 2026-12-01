-- =====================================================================
-- 20F-5E-2_GROWTH_REQUEST_RECOVERY
-- 연구소(aiu_research_action)와 본부·무기·특성 성장(aiu_development_action)에
-- "요청 번호(request id)" 기반 복구를 추가한다.
--
-- [문제]
--   두 함수는 저장 버전(save_version)만 검사한다. 서버가 거래를 끝낸 직후
--   통신이 끊기면, 클라이언트가 같은 요청을 다시 보내도 버전이 이미 올라가
--   'Save version conflict'만 돌아오고 "처리됐는지"를 알 수 없다.
--
-- [방식]
--   기존 함수 본문은 건드리지 않고(패치 위험 0), 새 래퍼 RPC 두 개를 추가한다.
--     aiu_research_request(...)     → 내부에서 aiu_research_action 호출
--     aiu_development_request(...)  → 내부에서 aiu_development_action 호출
--   래퍼는
--     1) 계정 잠금(전투와 같은 advisory lock 401)으로 같은 계정 요청을 줄 세우고
--     2) 이미 처리된 요청 번호면 원래 함수를 다시 실행하지 않고
--        "현재 저장 데이터 + duplicate:true"를 돌려준다.
--     3) 같은 요청 번호에 다른 내용이 오면 'Request already used'로 거부한다.
--     4) 원래 함수가 실패(예외)하면 영수증도 함께 롤백되어 남지 않는다.
--
-- [보존]
--   기존 RPC 권한·동작, 저장 데이터, 재화는 변경하지 않는다.
--   기존 RPC 차단(revoke)은 클라이언트 전환 확인 후 별도 단계에서 진행한다.
-- =====================================================================

BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '120s';


-- 01. 사전 확인: 대상 함수가 예상한 시그니처로 설치되어 있는지 확인
DO $check$
BEGIN
    PERFORM 'public.aiu_research_action(bigint,text,text,integer,integer)'::regprocedure;
    PERFORM 'public.aiu_development_action(bigint,text,text,text,text,text)'::regprocedure;
    PERFORM 'public.aiu_require_combat_idle(uuid)'::regprocedure;
END;
$check$;


-- 02. 요청 영수증 테이블
--   응답 전체(save_data)는 저장하지 않는다. 중복 요청에는 "현재" 저장 데이터를
--   돌려주는 것이 항상 최신이고 정확하기 때문이다(명예 RPC와 같은 원칙).
CREATE TABLE IF NOT EXISTS public.aiu_growth_request_receipts (
    user_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    request_id     uuid        NOT NULL,
    rpc_name       text        NOT NULL CHECK (rpc_name IN ('research','development')),
    payload        jsonb       NOT NULL,
    base_version   bigint      NOT NULL,
    result_version bigint      NOT NULL,
    created_at     timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY (user_id, request_id)
);

CREATE INDEX IF NOT EXISTS aiu_growth_request_receipts_recent
    ON public.aiu_growth_request_receipts (user_id, created_at DESC);

ALTER TABLE public.aiu_growth_request_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_growth_request_receipts FROM PUBLIC, anon, authenticated;


-- 03. 공통 처리 함수 (내부 전용, 클라이언트 호출 불가)
--   반환값:
--     NULL  → 처음 보는 요청 (호출한 쪽이 실제 작업을 진행)
--     jsonb → 이미 처리된 요청 (그대로 응답)
CREATE OR REPLACE FUNCTION public.aiu_growth_request_replay(
    p_user    uuid,
    p_request uuid,
    p_rpc     text,
    p_payload jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
    r public.aiu_growth_request_receipts%ROWTYPE;
    s public.player_saves%ROWTYPE;
BEGIN
    IF p_user IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_request IS NULL THEN
        RAISE EXCEPTION 'Request id required';
    END IF;

    -- 같은 계정의 요청을 한 줄로 세운다.
    -- 전투 시작·정산과 같은 잠금 키(401)이므로 전투와도 겹치지 않는다.
    -- (같은 트랜잭션 안에서 다시 잡아도 막히지 않는 재진입 잠금)
    PERFORM pg_advisory_xact_lock(hashtextextended(p_user::text, 401));

    SELECT * INTO r
    FROM public.aiu_growth_request_receipts
    WHERE user_id = p_user
      AND request_id = p_request;

    IF NOT FOUND THEN
        RETURN NULL;
    END IF;

    -- 같은 번호로 다른 작업을 시도하면 거부 (재사용·위조 방지)
    IF r.rpc_name IS DISTINCT FROM p_rpc
       OR r.payload IS DISTINCT FROM p_payload
    THEN
        RAISE EXCEPTION 'Request already used';
    END IF;

    SELECT * INTO STRICT s
    FROM public.player_saves
    WHERE user_id = p_user;

    RETURN jsonb_build_object(
        'save_data',      s.save_data,
        'save_version',   s.save_version,
        'duplicate',      true,
        'request_id',     p_request,
        'result_version', r.result_version
    );
END;
$fn$;

REVOKE ALL ON FUNCTION public.aiu_growth_request_replay(uuid,uuid,text,jsonb)
    FROM PUBLIC, anon, authenticated;


-- 04. 연구소 요청 RPC
CREATE OR REPLACE FUNCTION public.aiu_research_request(
    p_request          uuid,
    p_expected_version bigint,
    p_action           text    DEFAULT 'status',
    p_research_id      text    DEFAULT NULL,
    p_target_slot      integer DEFAULT NULL,
    p_boost_rate       integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
    u       uuid := auth.uid();
    payload jsonb;
    prior   jsonb;
    result  jsonb;
BEGIN
    -- 요청 내용을 정규화해서 보관 (재전송 시 같은 내용인지 비교용)
    payload := jsonb_build_object(
        'version',  p_expected_version,
        'action',   p_action,
        'research', p_research_id,
        'slot',     p_target_slot,
        'boost',    p_boost_rate
    );

    prior := public.aiu_growth_request_replay(u, p_request, 'research', payload);
    IF prior IS NOT NULL THEN
        RETURN prior;
    END IF;

    -- 실제 처리: 기존 함수가 인증·전투 중 차단·운영 제어·버전 검사를 모두 수행
    result := public.aiu_research_action(
        p_expected_version, p_action, p_research_id, p_target_slot, p_boost_rate
    );

    -- 성공한 경우에만 여기까지 온다. 예외 시 아래 영수증도 함께 롤백된다.
    INSERT INTO public.aiu_growth_request_receipts (
        user_id, request_id, rpc_name, payload, base_version, result_version
    ) VALUES (
        u, p_request, 'research', payload,
        p_expected_version, (result->>'save_version')::bigint
    );

    RETURN result || jsonb_build_object('duplicate', false, 'request_id', p_request);
END;
$fn$;


-- 05. 본부·무기·특성 성장 요청 RPC
CREATE OR REPLACE FUNCTION public.aiu_development_request(
    p_request uuid,
    p_version bigint,
    p_action  text,
    p_kind    text,
    p_agent   text DEFAULT '',
    p_id      text DEFAULT '',
    p_method  text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
    u       uuid := auth.uid();
    payload jsonb;
    prior   jsonb;
    result  jsonb;
BEGIN
    payload := jsonb_build_object(
        'version', p_version,
        'action',  p_action,
        'kind',    p_kind,
        'agent',   coalesce(p_agent,''),
        'id',      coalesce(p_id,''),
        'method',  coalesce(p_method,'')
    );

    prior := public.aiu_growth_request_replay(u, p_request, 'development', payload);
    IF prior IS NOT NULL THEN
        RETURN prior;
    END IF;

    result := public.aiu_development_action(
        p_version, p_action, p_kind,
        coalesce(p_agent,''), coalesce(p_id,''), coalesce(p_method,'')
    );

    INSERT INTO public.aiu_growth_request_receipts (
        user_id, request_id, rpc_name, payload, base_version, result_version
    ) VALUES (
        u, p_request, 'development', payload,
        p_version, (result->>'save_version')::bigint
    );

    RETURN result || jsonb_build_object('duplicate', false, 'request_id', p_request);
END;
$fn$;


-- 06. 권한: 로그인 사용자만 실행, 익명 차단
REVOKE ALL ON FUNCTION
    public.aiu_research_request(uuid,bigint,text,text,integer,integer),
    public.aiu_development_request(uuid,bigint,text,text,text,text,text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.aiu_research_request(uuid,bigint,text,text,integer,integer),
    public.aiu_development_request(uuid,bigint,text,text,text,text,text)
TO authenticated;


-- 07. 설치 결과 확인
SELECT
    to_regclass('public.aiu_growth_request_receipts') IS NOT NULL       AS receipt_table_created,
    (SELECT relrowsecurity FROM pg_class
      WHERE oid = 'public.aiu_growth_request_receipts'::regclass)       AS receipt_rls_enabled,
    NOT has_table_privilege('authenticated',
        'public.aiu_growth_request_receipts', 'SELECT')                 AS receipt_direct_read_blocked,
    has_function_privilege('authenticated',
        'public.aiu_research_request(uuid,bigint,text,text,integer,integer)', 'EXECUTE')
                                                                        AS research_authenticated_allowed,
    NOT has_function_privilege('anon',
        'public.aiu_research_request(uuid,bigint,text,text,integer,integer)', 'EXECUTE')
                                                                        AS research_anonymous_blocked,
    has_function_privilege('authenticated',
        'public.aiu_development_request(uuid,bigint,text,text,text,text,text)', 'EXECUTE')
                                                                        AS development_authenticated_allowed,
    NOT has_function_privilege('anon',
        'public.aiu_development_request(uuid,bigint,text,text,text,text,text)', 'EXECUTE')
                                                                        AS development_anonymous_blocked,
    NOT has_function_privilege('authenticated',
        'public.aiu_growth_request_replay(uuid,uuid,text,jsonb)', 'EXECUTE')
                                                                        AS replay_helper_internal_only,
    has_function_privilege('authenticated',
        'public.aiu_research_action(bigint,text,text,integer,integer)', 'EXECUTE')
                                                                        AS legacy_research_rpc_preserved,
    has_function_privilege('authenticated',
        'public.aiu_development_action(bigint,text,text,text,text,text)', 'EXECUTE')
                                                                        AS legacy_development_rpc_preserved;

COMMIT;
