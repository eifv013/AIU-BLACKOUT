-- =====================================================================
-- 20G-P1_REWARD_POLICY_VERSION_PIN  (설치)
-- 보상 규칙을 바꿔도 진행 중인 전투는 출격 때 잡은 규칙 버전으로 정산되게 한다.
--   1) 규칙 이력 표: (작전, 구역, 난이도, 버전)별 상한을 영구 보관. 수정 불가, 회수(revoked) 표시만 가능
--   2) 규칙 표 트리거: 상한이 바뀌면 버전 +1, 새 버전을 이력에 기록
--   3) aiu_run_finish_v2 13단계: 현재 규칙 대신 이력에서 출격 당시 버전을 확인
--      (오류 문구 'Combat reward policy changed'는 게임 코드 호환을 위해 그대로)
-- 보상 계산식, 상한 값은 바꾸지 않는다. 원본 함수는 aiu_combat_function_backups '20G-P1'에 보관.
-- 긴급 차단: UPDATE aiu_combat_reward_policy_history SET revoked=true, revoked_at=now(), revoke_reason='...'
--            WHERE operation=.. AND sector=.. AND difficulty=.. AND policy_version=..;
-- =====================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

CREATE TABLE IF NOT EXISTS public.aiu_combat_reward_policy_history (
    operation      text        NOT NULL,
    sector         integer     NOT NULL,
    difficulty     integer     NOT NULL,
    policy_version bigint      NOT NULL,
    limits         jsonb       NOT NULL,
    recorded_at    timestamptz NOT NULL DEFAULT clock_timestamp(),
    revoked        boolean     NOT NULL DEFAULT false,
    revoked_at     timestamptz,
    revoke_reason  text,
    PRIMARY KEY (operation, sector, difficulty, policy_version)
);
ALTER TABLE public.aiu_combat_reward_policy_history ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_combat_reward_policy_history FROM PUBLIC, anon, authenticated;

-- 현재 규칙 360개를 이력의 시작점으로
INSERT INTO public.aiu_combat_reward_policy_history (operation, sector, difficulty, policy_version, limits)
SELECT p.operation, p.sector, p.difficulty, p.policy_version,
       jsonb_build_object('credits', p.max_credits, 'cores', p.max_cores, 'alloy', p.max_alloy,
                          'tacticalData', p.max_data, 'residualCore', p.max_residual, 'prisms', 1)
FROM public.aiu_combat_reward_policy p
ON CONFLICT DO NOTHING;

-- 이력 보호: 회수 표시만 허용
CREATE OR REPLACE FUNCTION public.aiu_guard_reward_policy_history()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $fn$
BEGIN
    IF TG_OP = 'TRUNCATE' OR TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'Reward policy history is immutable';
    END IF;
    IF NEW.operation IS DISTINCT FROM OLD.operation OR NEW.sector IS DISTINCT FROM OLD.sector
       OR NEW.difficulty IS DISTINCT FROM OLD.difficulty OR NEW.policy_version IS DISTINCT FROM OLD.policy_version
       OR NEW.limits IS DISTINCT FROM OLD.limits OR NEW.recorded_at IS DISTINCT FROM OLD.recorded_at
       OR (OLD.revoked AND NOT NEW.revoked) THEN
        RAISE EXCEPTION 'Reward policy history is immutable';
    END IF;
    RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aiu_reward_policy_history_guard ON public.aiu_combat_reward_policy_history;
CREATE TRIGGER aiu_reward_policy_history_guard BEFORE UPDATE OR DELETE ON public.aiu_combat_reward_policy_history
    FOR EACH ROW EXECUTE FUNCTION public.aiu_guard_reward_policy_history();
DROP TRIGGER IF EXISTS aiu_reward_policy_history_truncate_guard ON public.aiu_combat_reward_policy_history;
CREATE TRIGGER aiu_reward_policy_history_truncate_guard BEFORE TRUNCATE ON public.aiu_combat_reward_policy_history
    FOR EACH STATEMENT EXECUTE FUNCTION public.aiu_guard_reward_policy_history();

-- 규칙 표: 상한이 바뀌면 버전 +1
CREATE OR REPLACE FUNCTION public.aiu_reward_policy_version_bump()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $fn$
BEGIN
    IF (NEW.max_credits, NEW.max_cores, NEW.max_alloy, NEW.max_data, NEW.max_residual)
       IS DISTINCT FROM (OLD.max_credits, OLD.max_cores, OLD.max_alloy, OLD.max_data, OLD.max_residual)
       AND NEW.policy_version <= OLD.policy_version THEN
        NEW.policy_version := OLD.policy_version + 1;
    END IF;
    IF NEW.policy_version < OLD.policy_version THEN
        RAISE EXCEPTION 'Reward policy version cannot go backwards';
    END IF;
    RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aiu_reward_policy_version_bump ON public.aiu_combat_reward_policy;
CREATE TRIGGER aiu_reward_policy_version_bump BEFORE UPDATE ON public.aiu_combat_reward_policy
    FOR EACH ROW EXECUTE FUNCTION public.aiu_reward_policy_version_bump();

-- 규칙 표: 새 버전을 이력에 기록 (같은 버전에 다른 상한이면 거부)
CREATE OR REPLACE FUNCTION public.aiu_reward_policy_record_history()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE v_limits jsonb := jsonb_build_object('credits', NEW.max_credits, 'cores', NEW.max_cores, 'alloy', NEW.max_alloy,
                                             'tacticalData', NEW.max_data, 'residualCore', NEW.max_residual, 'prisms', 1);
        v_old jsonb;
BEGIN
    SELECT h.limits INTO v_old FROM public.aiu_combat_reward_policy_history h
     WHERE h.operation = NEW.operation AND h.sector = NEW.sector AND h.difficulty = NEW.difficulty AND h.policy_version = NEW.policy_version;
    IF FOUND THEN
        IF v_old IS DISTINCT FROM v_limits THEN
            RAISE EXCEPTION 'Reward policy version % already recorded with different limits', NEW.policy_version;
        END IF;
    ELSE
        INSERT INTO public.aiu_combat_reward_policy_history (operation, sector, difficulty, policy_version, limits)
        VALUES (NEW.operation, NEW.sector, NEW.difficulty, NEW.policy_version, v_limits);
    END IF;
    RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aiu_reward_policy_record_history ON public.aiu_combat_reward_policy;
CREATE TRIGGER aiu_reward_policy_record_history AFTER INSERT OR UPDATE ON public.aiu_combat_reward_policy
    FOR EACH ROW EXECUTE FUNCTION public.aiu_reward_policy_record_history();
REVOKE ALL ON FUNCTION public.aiu_guard_reward_policy_history(), public.aiu_reward_policy_version_bump(), public.aiu_reward_policy_record_history() FROM PUBLIC, anon, authenticated;

-- 종료 함수 13단계 교체 (원본 보관)
DO $patch$
DECLARE
    v_sig  regprocedure := 'public.aiu_run_finish_v2(uuid,bigint,integer,integer,integer,boolean,integer,bigint,integer)'::regprocedure;
    v_def  text := pg_get_functiondef(v_sig);
    v_a    integer := position('-- 13. VALIDATE EXISTING ACTIVE POLICY' in v_def);
    v_b    integer := position('-- 14. SUBMIT COMBAT REPORT' in v_def);
    v_new  text;
BEGIN
    IF position('aiu_combat_reward_policy_history' in v_def) > 0 THEN
        RAISE NOTICE '20G-P1 already applied'; RETURN;
    END IF;
    IF v_a = 0 OR v_b <= v_a THEN RAISE EXCEPTION '20G-P1: step 13 anchor not found'; END IF;
    INSERT INTO public.aiu_combat_function_backups (migration_key, function_signature, function_definition, captured_at)
    VALUES ('20G-P1', v_sig::text, v_def, clock_timestamp());
    v_new := left(v_def, v_a - 1)
          || '-- 13. VALIDATE POLICY VERSION PINNED AT SORTIE (20G-P1)' || E'\n'
          || '        -- 출격 때 잡은 규칙 버전이 이력에 있고, 상한이 같고, 회수되지 않았으면 정산한다.' || E'\n'
          || '        PERFORM 1 FROM public.aiu_combat_reward_policy_history AS h' || E'\n'
          || '        WHERE h.operation = snap.operation AND h.sector = snap.sector AND h.difficulty = snap.difficulty' || E'\n'
          || '          AND h.policy_version = snap.policy_version AND h.limits = snap.policy_limits AND NOT h.revoked' || E'\n'
          || '        FOR SHARE;' || E'\n'
          || '        IF NOT FOUND THEN' || E'\n'
          || '            RAISE EXCEPTION ''Combat reward policy changed'';' || E'\n'
          || '        END IF;' || E'\n\n'
          || '        ' || substr(v_def, v_b);
    EXECUTE v_new;
END $patch$;

SELECT
    (SELECT count(*) FROM public.aiu_combat_reward_policy_history) AS history_rows,
    (SELECT count(*) FROM public.aiu_combat_reward_policy) AS policies,
    position('aiu_combat_reward_policy_history' in pg_get_functiondef('public.aiu_run_finish_v2(uuid,bigint,integer,integer,integer,boolean,integer,bigint,integer)'::regprocedure)) > 0 AS finish_patched,
    has_function_privilege('authenticated', 'public.aiu_run_finish_v2(uuid,bigint,integer,integer,integer,boolean,integer,bigint,integer)', 'EXECUTE') AS finish_still_callable,
    NOT has_table_privilege('authenticated', 'public.aiu_combat_reward_policy_history', 'SELECT') AS history_private,
    (SELECT count(*) FROM public.aiu_combat_function_backups WHERE migration_key = '20G-P1') AS backups;
COMMIT;
