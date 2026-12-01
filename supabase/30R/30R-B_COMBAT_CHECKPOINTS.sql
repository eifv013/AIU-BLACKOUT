-- =====================================================================
-- 30R-B_COMBAT_CHECKPOINTS  (설치)
-- 전투 중간 진행 상황(체크포인트)을 작전 ID별로 서버에 남기고, 같은 작전을 이어서 할 수 있게 한다.
--
--   표 1) aiu_combat_checkpoints        : (작전 ID, 순번)별 진행 값. 수정, 삭제 불가 (탈퇴 연쇄 삭제만 허용)
--   표 2) aiu_combat_run_sessions       : 작전별 세션 번호(epoch). 이어하기할 때마다 +1, 이전 기기의 저장은 거부
--   RPC  aiu_combat_checkpoint_save     : 체크포인트 저장 (순번 +1, 값 역행 금지, 서버 시간과 상한 검사)
--   RPC  aiu_combat_checkpoint_latest   : 마지막 체크포인트 조회
--   RPC  aiu_combat_resume              : 같은 작전 ID로 이어하기 (세션 번호 +1, 보급품 재소모 없음)
--
-- 보상, 저장(player_saves), 보급품은 바꾸지 않는다. 잠금은 기존 정산과 같은 계정 잠금(401)을 쓴다.
-- =====================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

-- ---------------------------------------------------------------------
-- 1. 표
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.aiu_combat_checkpoints (
    run_id          uuid        NOT NULL REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    seq             integer     NOT NULL CHECK (seq BETWEEN 1 AND 2000),
    session_epoch   integer     NOT NULL CHECK (session_epoch >= 0),
    seconds         integer     NOT NULL CHECK (seconds BETWEEN 0 AND 604800),
    kills           integer     NOT NULL CHECK (kills >= 0),
    bosses          integer     NOT NULL CHECK (bosses >= 0 AND bosses <= kills),
    level           integer     NOT NULL CHECK (level >= 1),
    run_credits     bigint      NOT NULL CHECK (run_credits >= 0),
    extra_cores     integer     NOT NULL CHECK (extra_cores >= 0 AND extra_cores <= bosses),
    server_elapsed  numeric     NOT NULL,           -- 저장 시점의 서버 기준 경과 초
    created_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY (run_id, seq)
);
CREATE INDEX IF NOT EXISTS aiu_combat_checkpoints_user_idx ON public.aiu_combat_checkpoints (user_id);

CREATE TABLE IF NOT EXISTS public.aiu_combat_run_sessions (
    run_id          uuid        PRIMARY KEY REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    epoch           integer     NOT NULL DEFAULT 0 CHECK (epoch >= 0),
    resume_count    integer     NOT NULL DEFAULT 0 CHECK (resume_count >= 0),
    last_resumed_at timestamptz
);
CREATE INDEX IF NOT EXISTS aiu_combat_run_sessions_user_idx ON public.aiu_combat_run_sessions (user_id);

ALTER TABLE public.aiu_combat_checkpoints  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aiu_combat_run_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_combat_checkpoints, public.aiu_combat_run_sessions FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. 보호 트리거 (20G-D1 방식: 계정이 이미 지워진 연쇄 삭제만 허용)
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_guard_combat_checkpoints()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $fn$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Combat checkpoints are immutable';
END $fn$;
DROP TRIGGER IF EXISTS aiu_combat_checkpoints_guard ON public.aiu_combat_checkpoints;
CREATE TRIGGER aiu_combat_checkpoints_guard BEFORE UPDATE OR DELETE ON public.aiu_combat_checkpoints
    FOR EACH ROW EXECUTE FUNCTION public.aiu_guard_combat_checkpoints();
DROP TRIGGER IF EXISTS aiu_combat_checkpoints_truncate_guard ON public.aiu_combat_checkpoints;
CREATE TRIGGER aiu_combat_checkpoints_truncate_guard BEFORE TRUNCATE ON public.aiu_combat_checkpoints
    FOR EACH STATEMENT EXECUTE FUNCTION public.aiu_guard_combat_checkpoints();

CREATE OR REPLACE FUNCTION public.aiu_guard_combat_run_sessions()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $fn$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    IF TG_OP <> 'UPDATE' THEN
        RAISE EXCEPTION 'Combat sessions are protected';
    END IF;
    -- 세션 번호는 1씩만 올라간다
    IF NEW.run_id IS DISTINCT FROM OLD.run_id OR NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.epoch <> OLD.epoch + 1 OR NEW.resume_count <> OLD.resume_count + 1 THEN
        RAISE EXCEPTION 'Combat sessions are protected';
    END IF;
    RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aiu_combat_run_sessions_guard ON public.aiu_combat_run_sessions;
CREATE TRIGGER aiu_combat_run_sessions_guard BEFORE UPDATE OR DELETE ON public.aiu_combat_run_sessions
    FOR EACH ROW EXECUTE FUNCTION public.aiu_guard_combat_run_sessions();
DROP TRIGGER IF EXISTS aiu_combat_run_sessions_truncate_guard ON public.aiu_combat_run_sessions;
CREATE TRIGGER aiu_combat_run_sessions_truncate_guard BEFORE TRUNCATE ON public.aiu_combat_run_sessions
    FOR EACH STATEMENT EXECUTE FUNCTION public.aiu_guard_combat_run_sessions();

-- ---------------------------------------------------------------------
-- 3. 내부: 체크포인트를 응답용 JSON으로
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_combat_checkpoint_json(c public.aiu_combat_checkpoints)
RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = '' AS $fn$
    SELECT CASE WHEN c.run_id IS NULL THEN NULL ELSE jsonb_build_object(
        'seq', c.seq, 'epoch', c.session_epoch, 'seconds', c.seconds, 'kills', c.kills, 'bosses', c.bosses,
        'level', c.level, 'run_credits', c.run_credits, 'extra_cores', c.extra_cores,
        'server_elapsed', round(c.server_elapsed, 3), 'saved_at', c.created_at) END
$fn$;

-- ---------------------------------------------------------------------
-- 4. RPC: 체크포인트 저장
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_combat_checkpoint_save(
    p_run uuid, p_epoch integer, p_seq integer,
    p_seconds integer, p_kills integer, p_bosses integer, p_level integer,
    p_run_credits bigint, p_extra_cores integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE
    u        uuid := auth.uid();
    r        public.aiu_run_audit%ROWTYPE;
    snap     public.aiu_combat_run_snapshots%ROWTYPE;
    prev     public.aiu_combat_checkpoints%ROWTYPE;
    same     public.aiu_combat_checkpoints%ROWTYPE;
    cp       public.aiu_combat_checkpoints%ROWTYPE;
    v_epoch  integer;
    v_elapsed numeric;
    v_boss_cap integer;
    v_credit_cap bigint;
BEGIN
    -- 01. 인증, 입력
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF num_nulls(p_run, p_epoch, p_seq, p_seconds, p_kills, p_bosses, p_level, p_run_credits, p_extra_cores) > 0
       OR p_epoch < 0 OR p_seq NOT BETWEEN 1 AND 2000
       OR p_seconds NOT BETWEEN 0 AND 604800 OR p_kills < 0 OR p_bosses < 0 OR p_bosses > p_kills
       OR p_level < 1 OR p_run_credits < 0 OR p_extra_cores < 0 OR p_extra_cores > p_bosses THEN
        RAISE EXCEPTION 'Invalid checkpoint request';
    END IF;

    -- 02. 계정 잠금 (기존 정산과 같은 키)
    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    -- 03. 본인 전투만 (다른 계정의 작전 ID는 '없음'으로 처리)
    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO snap FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Server-managed combat required'; END IF;

    -- 04. 같은 순번 재전송: 값이 같으면 중복 응답, 다르면 거부
    SELECT * INTO same FROM public.aiu_combat_checkpoints WHERE run_id = p_run AND seq = p_seq;
    IF FOUND THEN
        IF (same.session_epoch, same.seconds, same.kills, same.bosses, same.level, same.run_credits, same.extra_cores)
           IS DISTINCT FROM (p_epoch, p_seconds, p_kills, p_bosses, p_level, p_run_credits, p_extra_cores) THEN
            RAISE EXCEPTION 'Checkpoint sequence conflict';
        END IF;
        RETURN jsonb_build_object('success', true, 'duplicate', true, 'run_id', p_run,
                                  'checkpoint', public.aiu_combat_checkpoint_json(same));
    END IF;

    -- 05. 진행 중인 전투만
    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    -- 06. 세션 번호: 이어하기로 넘어간 이전 기기의 저장은 거부
    SELECT coalesce((SELECT epoch FROM public.aiu_combat_run_sessions WHERE run_id = p_run), 0) INTO v_epoch;
    IF p_epoch <> v_epoch THEN RAISE EXCEPTION 'Combat session superseded'; END IF;

    -- 07. 순번은 마지막 + 1
    SELECT * INTO prev FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;
    IF p_seq <> coalesce(prev.seq, 0) + 1 THEN RAISE EXCEPTION 'Checkpoint sequence gap'; END IF;

    -- 08. 역행 금지: 시간은 늘어야 하고 나머지는 줄면 안 된다
    IF prev.run_id IS NOT NULL AND (
           p_seconds <= prev.seconds OR p_kills < prev.kills OR p_bosses < prev.bosses
        OR p_level < prev.level OR p_run_credits < prev.run_credits OR p_extra_cores < prev.extra_cores) THEN
        RAISE EXCEPTION 'Checkpoint regression';
    END IF;

    -- 09. 변조 검사: 종료 보고(aiu_run_report_internal)와 같은 기준 + 출격 때 고정된 크레딧 상한
    v_elapsed := extract(epoch FROM clock_timestamp() - r.started_at);
    IF p_seconds > v_elapsed + 10 THEN RAISE EXCEPTION 'Checkpoint time exceeds server time'; END IF;
    v_boss_cap := CASE r.operation WHEN 'rush' THEN 5 WHEN 'endless' THEN greatest(0, p_seconds / 300 + 1) ELSE 3 END;
    v_credit_cap := (snap.policy_limits->>'credits')::bigint;
    IF p_kills::bigint > 100 + p_seconds::bigint * 100
       OR p_bosses > v_boss_cap
       OR p_level::bigint > 100 + p_kills::bigint * 10
       OR v_credit_cap IS NULL OR p_run_credits > v_credit_cap THEN
        RAISE EXCEPTION 'Checkpoint values rejected';
    END IF;

    -- 10. 기록
    INSERT INTO public.aiu_combat_checkpoints
        (run_id, user_id, seq, session_epoch, seconds, kills, bosses, level, run_credits, extra_cores, server_elapsed)
    VALUES (p_run, u, p_seq, p_epoch, p_seconds, p_kills, p_bosses, p_level, p_run_credits, p_extra_cores, v_elapsed)
    RETURNING * INTO cp;

    RETURN jsonb_build_object('success', true, 'duplicate', false, 'run_id', p_run,
                              'checkpoint', public.aiu_combat_checkpoint_json(cp));
END $fn$;

-- ---------------------------------------------------------------------
-- 5. RPC: 마지막 체크포인트 조회
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_combat_checkpoint_latest(p_run uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE u uuid := auth.uid(); r public.aiu_run_audit%ROWTYPE; cp public.aiu_combat_checkpoints%ROWTYPE;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL THEN RAISE EXCEPTION 'Invalid combat session'; END IF;
    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;
    RETURN jsonb_build_object(
        'success', true, 'run_id', p_run, 'status', r.status,
        'open', r.status = 'open' AND r.finished_at IS NULL,
        'epoch', coalesce((SELECT epoch FROM public.aiu_combat_run_sessions WHERE run_id = p_run), 0),
        'checkpoint_count', coalesce(cp.seq, 0),
        'checkpoint', public.aiu_combat_checkpoint_json(cp));
END $fn$;

-- ---------------------------------------------------------------------
-- 6. RPC: 같은 작전 ID로 이어하기
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_combat_resume(p_run uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE
    u    uuid := auth.uid();
    r    public.aiu_run_audit%ROWTYPE;
    snap public.aiu_combat_run_snapshots%ROWTYPE;
    ses  public.aiu_combat_run_sessions%ROWTYPE;
    cp   public.aiu_combat_checkpoints%ROWTYPE;
    sup  public.aiu_combat_supply_receipts%ROWTYPE;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL THEN RAISE EXCEPTION 'Invalid combat session'; END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO snap FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Server-managed combat required'; END IF;
    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    -- 세션 번호 +1 (이전 기기는 다음 저장부터 'Combat session superseded')
    INSERT INTO public.aiu_combat_run_sessions (run_id, user_id, epoch, resume_count, last_resumed_at)
    VALUES (p_run, u, 1, 1, clock_timestamp())
    ON CONFLICT (run_id) DO UPDATE
        SET epoch = public.aiu_combat_run_sessions.epoch + 1,
            resume_count = public.aiu_combat_run_sessions.resume_count + 1,
            last_resumed_at = clock_timestamp()
    RETURNING * INTO ses;

    SELECT * INTO cp FROM public.aiu_combat_checkpoints WHERE run_id = p_run ORDER BY seq DESC LIMIT 1;
    SELECT * INTO sup FROM public.aiu_combat_supply_receipts WHERE run_id = p_run AND user_id = u;

    -- 보급품, 저장, 보상은 건드리지 않는다
    RETURN jsonb_build_object(
        'success', true, 'resumed', true, 'run_id', p_run,
        'epoch', ses.epoch, 'resume_count', ses.resume_count,
        'agent', r.agent, 'operation', r.operation, 'sector', r.sector, 'difficulty', r.difficulty,
        'started_at', r.started_at,
        'server_elapsed', round(extract(epoch FROM clock_timestamp() - r.started_at), 3),
        'source_save_version', snap.source_save_version,
        'policy_version', snap.policy_version,
        'supplies', coalesce(sup.consumed_supplies, '{}'::jsonb),
        'next_seq', coalesce(cp.seq, 0) + 1,
        'checkpoint', public.aiu_combat_checkpoint_json(cp));
END $fn$;

-- ---------------------------------------------------------------------
-- 7. 권한
-- ---------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.aiu_guard_combat_checkpoints(), public.aiu_guard_combat_run_sessions(),
    public.aiu_combat_checkpoint_json(public.aiu_combat_checkpoints) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION
    public.aiu_combat_checkpoint_save(uuid, integer, integer, integer, integer, integer, integer, bigint, integer),
    public.aiu_combat_checkpoint_latest(uuid),
    public.aiu_combat_resume(uuid)
    FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
    public.aiu_combat_checkpoint_save(uuid, integer, integer, integer, integer, integer, integer, bigint, integer),
    public.aiu_combat_checkpoint_latest(uuid),
    public.aiu_combat_resume(uuid)
    TO authenticated;

COMMIT;

SELECT
    to_regclass('public.aiu_combat_checkpoints') IS NOT NULL AS checkpoints_table,
    to_regclass('public.aiu_combat_run_sessions') IS NOT NULL AS sessions_table,
    has_function_privilege('authenticated', 'public.aiu_combat_checkpoint_save(uuid,integer,integer,integer,integer,integer,integer,bigint,integer)', 'EXECUTE') AS save_callable,
    NOT has_function_privilege('anon', 'public.aiu_combat_resume(uuid)', 'EXECUTE') AS anon_blocked,
    NOT has_table_privilege('authenticated', 'public.aiu_combat_checkpoints', 'SELECT') AS table_private;
