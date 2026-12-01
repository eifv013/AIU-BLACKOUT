-- =====================================================================
-- 20G-E1_COMBAT_SERVER_ROLLOUT_ACTIVATION  (설치, 전환 스위치는 꺼진 상태)
-- 일반 플레이어 계정이 새 버전(4.1.0 이상)으로 처음 로그인할 때 서버 전환되는 장치.
--
-- 전환 조건 (하나라도 안 맞으면 전환하지 않고 이유만 돌려줌, 오류 아님)
--   - 전환 스위치(aiu_combat_rollout_control.enabled) 켜짐
--   - 게임 버전이 최소 버전 이상
--   - 계정 역할이 player (관리자는 제외, 테스터는 이미 전환됨)
--   - 예전에 서버 관리였다가 해제된 계정이 아님
--   - 저장 데이터 형식 정상, 요원 1명 이상
--   - 기존 방식 연구가 진행 중이지 않음 (끝난 뒤 다음 로그인에 전환)
--   - 진행 중인 서버 전투가 없음 (옛 방식 기록 전용 전투는 막지 않음)
-- 전환 시 하는 일 (20E-5C 테스트 계정 전환과 같은 절차)
--   1) 전환 직전 저장 데이터 백업 (aiu_save_migration_backup)
--   2) 기존 진행도 기준 기록 (aiu_combat_legacy_progression)
--   3) 활성화 기록 → 트리거가 서버 관리 계정으로 등록
-- 전환은 되돌릴 수 없으므로 스위치는 끈 채로 설치하고, 출시 확인 후 켠다.
-- =====================================================================

BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

-- 01. 전환 스위치 (한 줄짜리 설정 표)
CREATE TABLE IF NOT EXISTS public.aiu_combat_rollout_control (
    id                     integer     PRIMARY KEY CHECK (id = 1),
    enabled                boolean     NOT NULL DEFAULT false,
    minimum_client_version text        NOT NULL DEFAULT '4.1.0',
    updated_at             timestamptz NOT NULL DEFAULT clock_timestamp()
);
INSERT INTO public.aiu_combat_rollout_control (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
ALTER TABLE public.aiu_combat_rollout_control ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_combat_rollout_control FROM PUBLIC, anon, authenticated;

-- 02. 본인 계정 서버 전환 RPC
CREATE OR REPLACE FUNCTION public.aiu_activate_my_combat_server(
    p_client_version   text,
    p_expected_version bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $fn$
DECLARE
    v_user    uuid := auth.uid();
    v_control public.aiu_combat_rollout_control%ROWTYPE;
    v_save    public.player_saves%ROWTYPE;
    v_role    text;
BEGIN
    IF v_user IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 전투와 같은 계정 잠금
    PERFORM public.aiu_require_combat_idle(v_user);

    IF EXISTS (SELECT 1 FROM public.aiu_combat_server_activation a WHERE a.user_id = v_user) THEN
        RETURN jsonb_build_object('activated', true, 'already', true);
    END IF;

    SELECT * INTO v_control FROM public.aiu_combat_rollout_control c WHERE c.id = 1;
    IF NOT FOUND OR NOT v_control.enabled THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'rollout_disabled');
    END IF;

    IF p_client_version IS NULL
       OR p_client_version !~ '^[0-9]{1,6}([.][0-9]{1,6}){2,3}$'
       OR public.aiu_compare_game_versions(p_client_version, v_control.minimum_client_version) < 0
    THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'client_outdated',
                                  'minimum_client_version', v_control.minimum_client_version);
    END IF;

    v_role := public.aiu_get_account_role(v_user);
    IF v_role IS DISTINCT FROM 'player' THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'role_not_eligible');
    END IF;

    -- 예전에 서버 관리였다가 해제된 계정은 운영자 확인 대상
    IF EXISTS (SELECT 1 FROM public.aiu_server_managed_accounts m WHERE m.user_id = v_user) THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'formerly_managed');
    END IF;

    SELECT * INTO v_save FROM public.player_saves s WHERE s.user_id = v_user FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'save_missing');
    END IF;

    IF v_save.save_version IS DISTINCT FROM p_expected_version THEN
        RAISE EXCEPTION 'Save version conflict';
    END IF;

    IF jsonb_typeof(v_save.save_data->'profile') IS DISTINCT FROM 'object'
       OR jsonb_typeof(v_save.save_data->'progression') IS DISTINCT FROM 'object'
       OR jsonb_typeof(v_save.save_data #> '{progression,owned}') IS DISTINCT FROM 'array'
       OR jsonb_array_length(v_save.save_data #> '{progression,owned}') < 1
       OR jsonb_typeof(v_save.save_data #> '{progression,researchJobs}') IS DISTINCT FROM 'array'
    THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'save_invalid');
    END IF;

    IF coalesce(v_save.save_data->>'researchServer', '') <> '1'
       AND jsonb_array_length(v_save.save_data #> '{progression,researchJobs}') > 0
    THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'legacy_research_pending');
    END IF;

    -- 진행 중인 '서버 전투'만 막는다. 옛 방식(기록 전용) 전투가 열린 채 남아 있어도 전환을 막지 않는다.
    -- (게임을 전투 중에 끄면 옛 방식 기록은 열린 채 남을 수 있음)
    IF EXISTS (SELECT 1 FROM public.aiu_run_audit r
               JOIN public.aiu_combat_run_snapshots s ON s.run_id = r.run_id AND s.user_id = r.user_id
               WHERE r.user_id = v_user AND r.status = 'open' AND r.finished_at IS NULL) THEN
        RETURN jsonb_build_object('activated', false, 'reason', 'combat_open');
    END IF;

    -- 1) 전환 직전 백업
    INSERT INTO public.aiu_save_migration_backup (user_id, save_version, save_data, game_version, original_updated_at)
    VALUES (v_user, v_save.save_version, v_save.save_data, v_save.game_version, v_save.updated_at)
    ON CONFLICT (user_id, save_version) DO NOTHING;

    -- 2) 기존 진행도 기준
    INSERT INTO public.aiu_combat_legacy_progression (user_id, unlocked_sector, source_save_version, agent_clears)
    VALUES (v_user,
            coalesce((v_save.save_data #>> '{progression,sectorUnlocked}')::integer, 0),
            v_save.save_version,
            coalesce(v_save.save_data #> '{progression,agentClears}', '{}'::jsonb))
    ON CONFLICT (user_id) DO UPDATE
        SET unlocked_sector     = EXCLUDED.unlocked_sector,
            source_save_version = EXCLUDED.source_save_version,
            agent_clears        = EXCLUDED.agent_clears;

    -- 3) 활성화 (트리거가 서버 관리 계정으로 등록)
    INSERT INTO public.aiu_combat_server_activation (user_id) VALUES (v_user);

    RETURN jsonb_build_object('activated', true, 'already', false, 'backup_save_version', v_save.save_version);
END;
$fn$;

REVOKE ALL ON FUNCTION public.aiu_activate_my_combat_server(text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.aiu_activate_my_combat_server(text, bigint) TO authenticated;

-- 03. 설치 확인
SELECT
    (SELECT enabled FROM public.aiu_combat_rollout_control WHERE id = 1) = false                         AS rollout_switch_off,
    (SELECT minimum_client_version FROM public.aiu_combat_rollout_control WHERE id = 1)                   AS minimum_client_version,
    NOT has_table_privilege('authenticated', 'public.aiu_combat_rollout_control', 'SELECT')               AS control_table_private,
    has_function_privilege('authenticated', 'public.aiu_activate_my_combat_server(text,bigint)', 'EXECUTE') AS rpc_authenticated_allowed,
    NOT has_function_privilege('anon', 'public.aiu_activate_my_combat_server(text,bigint)', 'EXECUTE')     AS rpc_anonymous_blocked,
    (SELECT count(*) FROM public.aiu_combat_server_activation)                                           AS activated_accounts;

COMMIT;
