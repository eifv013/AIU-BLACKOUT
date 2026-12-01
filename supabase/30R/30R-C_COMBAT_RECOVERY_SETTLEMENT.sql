-- =====================================================================
-- 30R-C_COMBAT_RECOVERY_SETTLEMENT  (30R-B 다음에 설치)
-- 끝내지 못한 작전을 마지막으로 검증된 체크포인트 기준으로 정산한다.
--
--   표  aiu_combat_recovery_receipts : 작전별 중간 복귀 영수증 (한 번만, 수정·삭제 불가)
--   RPC aiu_combat_recover_settle    : 마지막 체크포인트 값으로 기존 정산 경로(aiu_run_finish_v2)를 "승리 아님"으로 호출
--                                     → 진행 보상만 지급, 작전 성공 보상(승리 보너스, 프리즘)과 클리어·최초 클리어 없음
--                                     → 보상 규칙 버전 고정, 저장 버전 검사, 중복 방지, 영수증 보호는 기존 함수가 그대로 수행
--                                     체크포인트가 없으면 기존 포기 처리(aiu_abandon_server_combat), 보상 0
--   aiu_my_combat_transaction_status: 기존 응답에 체크포인트, 세션 번호, 이어하기·복귀 가능 여부를 덧붙인다 (기존 키 유지)
--
-- 원본 함수는 aiu_combat_function_backups '30R-C'에 보관. 보상 계산식과 규칙 360개는 바꾸지 않는다.
-- =====================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

-- ---------------------------------------------------------------------
-- 1. 중간 복귀 영수증
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.aiu_combat_recovery_receipts (
    run_id          uuid        PRIMARY KEY REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    outcome         text        NOT NULL CHECK (outcome IN ('settled', 'no_checkpoint', 'flagged')),
    checkpoint_seq  integer,
    checkpoint      jsonb,
    expected_version bigint     NOT NULL,
    recovered_at    timestamptz NOT NULL DEFAULT clock_timestamp(),
    CHECK ((outcome = 'no_checkpoint') = (checkpoint_seq IS NULL))
);
CREATE INDEX IF NOT EXISTS aiu_combat_recovery_receipts_user_idx ON public.aiu_combat_recovery_receipts (user_id);
ALTER TABLE public.aiu_combat_recovery_receipts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_combat_recovery_receipts FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.aiu_guard_combat_recovery_receipts()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $fn$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Combat recovery receipts are immutable';
END $fn$;
DROP TRIGGER IF EXISTS aiu_combat_recovery_receipts_guard ON public.aiu_combat_recovery_receipts;
CREATE TRIGGER aiu_combat_recovery_receipts_guard BEFORE UPDATE OR DELETE ON public.aiu_combat_recovery_receipts
    FOR EACH ROW EXECUTE FUNCTION public.aiu_guard_combat_recovery_receipts();
DROP TRIGGER IF EXISTS aiu_combat_recovery_receipts_truncate_guard ON public.aiu_combat_recovery_receipts;
CREATE TRIGGER aiu_combat_recovery_receipts_truncate_guard BEFORE TRUNCATE ON public.aiu_combat_recovery_receipts
    FOR EACH STATEMENT EXECUTE FUNCTION public.aiu_guard_combat_recovery_receipts();

-- ---------------------------------------------------------------------
-- 2. RPC: 중간 복귀 정산
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_combat_recover_settle(p_run uuid, p_expected_version bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE
    u    uuid := auth.uid();
    r    public.aiu_run_audit%ROWTYPE;
    rec  public.aiu_combat_recovery_receipts%ROWTYPE;
    cp   public.aiu_combat_checkpoints%ROWTYPE;
    f    jsonb;
    v_outcome text;
    v_recovery jsonb;
BEGIN
    -- 01. 인증, 입력
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL OR p_expected_version IS NULL OR p_expected_version < 0 THEN
        RAISE EXCEPTION 'Invalid recovery request';
    END IF;

    -- 02. 계정 잠금 (기존 정산과 같은 키, 하위 함수가 다시 잡아도 막히지 않음)
    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    -- 03. 본인 전투만
    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u) THEN
        RAISE EXCEPTION 'Server-managed combat required';
    END IF;

    -- 04. 이미 복귀 처리한 작전: 같은 체크포인트로 결과만 다시 돌려준다 (재지급 없음)
    SELECT * INTO rec FROM public.aiu_combat_recovery_receipts WHERE run_id = p_run;
    IF FOUND THEN
        IF rec.user_id IS DISTINCT FROM u THEN RAISE EXCEPTION 'Recovery ownership mismatch'; END IF;
        IF rec.expected_version IS DISTINCT FROM p_expected_version THEN
            RAISE EXCEPTION 'Recovery payload mismatch';
        END IF;
        IF rec.outcome = 'settled' THEN
            SELECT * INTO STRICT cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run AND seq = rec.checkpoint_seq;
            f := public.aiu_run_finish_v2(p_run, rec.expected_version, cp.seconds, cp.kills, cp.bosses, false,
                                          cp.level, cp.run_credits, cp.extra_cores);
            RETURN f || jsonb_build_object('recovered', true, 'recovery_duplicate', true,
                                           'success_reward', false, 'first_clear_reward', false,
                                           'recovery', jsonb_build_object('outcome', rec.outcome,
                                               'checkpoint', rec.checkpoint, 'recovered_at', rec.recovered_at));
        END IF;
        RETURN jsonb_build_object('settled', false, 'recovered', false, 'recovery_duplicate', true,
                                  'reward_granted', false, 'run_id', p_run, 'status', r.status,
                                  'recovery', jsonb_build_object('outcome', rec.outcome, 'recovered_at', rec.recovered_at));
    END IF;

    -- 05. 진행 중인 전투만 (정상 종료된 작전은 다시 정산하지 않는다)
    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    -- 06. 마지막으로 검증된 체크포인트
    SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;

    IF NOT FOUND THEN
        -- 진행 기록이 없으면 기존 포기 처리 (보상 0)
        f := public.aiu_abandon_server_combat(p_run);
        INSERT INTO public.aiu_combat_recovery_receipts (run_id, user_id, outcome, expected_version)
        VALUES (p_run, u, 'no_checkpoint', p_expected_version);
        RETURN f || jsonb_build_object('settled', false, 'recovered', false, 'recovery_duplicate', false,
                                       'reason', 'no_checkpoint',
                                       'recovery', jsonb_build_object('outcome', 'no_checkpoint'));
    END IF;

    -- 07. 기존 정산 경로를 "승리 아님"으로 호출
    --     저장 버전 검사, 규칙 버전 고정, 보고 검증, 보상 계산·영수증, 숙련도까지 기존 함수가 처리한다.
    f := public.aiu_run_finish_v2(p_run, p_expected_version, cp.seconds, cp.kills, cp.bosses, false,
                                  cp.level, cp.run_credits, cp.extra_cores);

    v_outcome := CASE WHEN f->>'settled' = 'true' THEN 'settled' ELSE 'flagged' END;
    v_recovery := public.aiu_combat_checkpoint_json(cp);
    INSERT INTO public.aiu_combat_recovery_receipts (run_id, user_id, outcome, checkpoint_seq, checkpoint, expected_version)
    VALUES (p_run, u, v_outcome, cp.seq, v_recovery, p_expected_version);

    RETURN f || jsonb_build_object('recovered', v_outcome = 'settled', 'recovery_duplicate', false,
                                   'success_reward', false, 'first_clear_reward', false,
                                   'recovery', jsonb_build_object('outcome', v_outcome, 'checkpoint', v_recovery));
END $fn$;

-- ---------------------------------------------------------------------
-- 3. aiu_my_combat_transaction_status: 체크포인트 정보 추가 (원본 보관, 기존 키 유지)
-- ---------------------------------------------------------------------
DO $patch$
DECLARE v_sig regprocedure := 'public.aiu_my_combat_transaction_status()'::regprocedure; v_def text := pg_get_functiondef(v_sig);
BEGIN
    IF position('30R-C' in v_def) = 0 THEN
        INSERT INTO public.aiu_combat_function_backups (migration_key, function_signature, function_definition, captured_at)
        VALUES ('30R-C', v_sig::text, v_def, clock_timestamp());
    END IF;
END $patch$;

CREATE OR REPLACE FUNCTION public.aiu_my_combat_transaction_status()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $fn$
-- 30R-C: checkpoint, epoch, next_seq, resumable, recovery_available 추가
DECLARE
    u uuid := auth.uid();
    v_run jsonb;
    v_run_id uuid;
    v_active boolean;
    cp public.aiu_combat_checkpoints%ROWTYPE;
    v_epoch integer;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;

    SELECT r.run_id, jsonb_build_object(
        'run_id', r.run_id, 'agent', r.agent, 'operation', r.operation, 'sector', r.sector,
        'difficulty', r.difficulty, 'started_at', r.started_at,
        'source_save_version', s.source_save_version, 'policy_version', s.policy_version)
    INTO v_run_id, v_run
    FROM public.aiu_run_audit AS r
    JOIN public.aiu_combat_run_snapshots AS s ON s.run_id = r.run_id AND s.user_id = r.user_id
    WHERE r.user_id = u AND r.status = 'open' AND r.finished_at IS NULL
    ORDER BY r.started_at DESC
    LIMIT 1;

    v_active := public.aiu_combat_server_enabled();

    IF v_run_id IS NOT NULL THEN
        SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = v_run_id ORDER BY seq DESC LIMIT 1;
        v_epoch := coalesce((SELECT epoch FROM public.aiu_combat_run_sessions WHERE run_id = v_run_id), 0);
        v_run := v_run || jsonb_build_object(
            'epoch', v_epoch,
            'next_seq', coalesce(cp.seq, 0) + 1,
            'server_elapsed', round(extract(epoch FROM clock_timestamp() - (v_run->>'started_at')::timestamptz), 3),
            'checkpoint', public.aiu_combat_checkpoint_json(cp));
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'server_managed', v_active,
        'combat_in_progress', v_run IS NOT NULL,
        'mutation_blocked', v_run IS NOT NULL,
        'recovery_required', v_run IS NOT NULL AND NOT v_active,
        'resumable', v_run IS NOT NULL AND v_active,
        'recovery_available', v_run IS NOT NULL AND v_active AND cp.run_id IS NOT NULL,
        'run', v_run);
END $fn$;

-- ---------------------------------------------------------------------
-- 4. 권한
-- ---------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.aiu_guard_combat_recovery_receipts() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.aiu_combat_recover_settle(uuid, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.aiu_combat_recover_settle(uuid, bigint) TO authenticated;
REVOKE ALL ON FUNCTION public.aiu_my_combat_transaction_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.aiu_my_combat_transaction_status() TO authenticated;
COMMIT;

SELECT
    to_regclass('public.aiu_combat_recovery_receipts') IS NOT NULL AS recovery_table,
    has_function_privilege('authenticated', 'public.aiu_combat_recover_settle(uuid,bigint)', 'EXECUTE') AS recover_callable,
    NOT has_function_privilege('anon', 'public.aiu_combat_recover_settle(uuid,bigint)', 'EXECUTE') AS anon_blocked,
    position('30R-C' in pg_get_functiondef('public.aiu_my_combat_transaction_status()'::regprocedure)) > 0 AS status_patched,
    (SELECT count(*) FROM public.aiu_combat_function_backups WHERE migration_key = '30R-C') AS backups;
