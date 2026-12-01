-- =====================================================================
-- 30S-H1_FIELD_SUPPLY_SERVER  (설치, 테스트 DB 먼저)
-- 현장 보급관 구매를 서버 거래로 검증·기록한다. 보급권은 작전 전용 재화로, 계정 재화와 정산에는 관여하지 않는다.
--
--   표  aiu_field_supply_offers    : 상품 8종과 가격 (서버가 가격의 기준). 플레이어 접근 불가
--   표  aiu_field_supply_purchases : 작전별 구매 장부. (작전, 상품) 1건만 → 1/1. 요청 ID 1건만 → 중복 방지. 수정·삭제 불가
--   RPC aiu_field_supply_purchase  : 구매. 진행 증거(시간·처치·보스·레벨·정산 크레딧)와 보유 보급권 주장값을 서버가 검사
--   RPC aiu_field_supply_status    : 작전의 구매 기록 조회 (재접속·이어하기 때 복원용)
--
-- 보급권 상한 (서버 계산): floor((처치 x 8 + 보스 x 100) / 90) + 웨이브 보상 상한 8 x 웨이브 수
--   (처치 1회 최대 8점 = 정예, 보스 최대 100점 = 최종 보스. 클라이언트 적립식보다 항상 크거나 같다)
-- player_saves, 정산 크레딧, 랭킹, 보상 규칙은 건드리지 않는다. 계정 잠금은 기존 전투와 같은 401.
-- =====================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

-- ---------------------------------------------------------------------
-- 1. 상품표
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.aiu_field_supply_offers (
    offer_id   text    PRIMARY KEY CHECK (offer_id ~ '^[a-z]{2,16}$'),
    name       text    NOT NULL,
    price      integer NOT NULL CHECK (price BETWEEN 1 AND 1000),
    sort       integer NOT NULL,
    active     boolean NOT NULL DEFAULT true
);
ALTER TABLE public.aiu_field_supply_offers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_field_supply_offers FROM PUBLIC, anon, authenticated;

INSERT INTO public.aiu_field_supply_offers (offer_id, name, price, sort) VALUES
    ('med',     '응급 처치 세트', 12, 1),
    ('drone',   '회수 드론',      10, 2),
    ('cell',    '과부하 셀',      18, 3),
    ('ration',  '전투 식량',      20, 4),
    ('boost',   '기동 부스터',    22, 5),
    ('intel',   '전술 분석 자료', 25, 6),
    ('plating', '현장 장갑판',    30, 7),
    ('fire',    '화력 지원',      35, 8)
ON CONFLICT (offer_id) DO NOTHING;

-- ---------------------------------------------------------------------
-- 2. 구매 장부
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.aiu_field_supply_purchases (
    run_id          uuid        NOT NULL REFERENCES public.aiu_run_audit(run_id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    request_id      uuid        NOT NULL,
    offer_id        text        NOT NULL REFERENCES public.aiu_field_supply_offers(offer_id),
    price           integer     NOT NULL CHECK (price > 0),
    claimed_earned  integer     NOT NULL CHECK (claimed_earned >= 0),
    spent_after     integer     NOT NULL CHECK (spent_after > 0 AND spent_after <= claimed_earned),
    seconds         integer     NOT NULL CHECK (seconds BETWEEN 0 AND 604800),
    kills           integer     NOT NULL CHECK (kills >= 0),
    bosses          integer     NOT NULL CHECK (bosses >= 0),
    level           integer     NOT NULL CHECK (level >= 1),
    run_credits     bigint      NOT NULL CHECK (run_credits >= 0),
    server_elapsed  numeric     NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY (run_id, offer_id),
    UNIQUE (user_id, request_id)
);
CREATE INDEX IF NOT EXISTS aiu_field_supply_purchases_user_idx ON public.aiu_field_supply_purchases (user_id);
ALTER TABLE public.aiu_field_supply_purchases ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aiu_field_supply_purchases FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.aiu_guard_field_supply_purchases()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $fn$
BEGIN
    -- 20G-D1: 계정 삭제(auth.users 행이 이미 없음)로 인한 연쇄 삭제는 허용
    IF TG_OP = 'DELETE' AND (to_jsonb(OLD) ? 'user_id')
       AND NOT EXISTS (SELECT 1 FROM auth.users au WHERE au.id = (to_jsonb(OLD)->>'user_id')::uuid) THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Field supply purchases are immutable';
END $fn$;
DROP TRIGGER IF EXISTS aiu_field_supply_purchases_guard ON public.aiu_field_supply_purchases;
CREATE TRIGGER aiu_field_supply_purchases_guard BEFORE UPDATE OR DELETE ON public.aiu_field_supply_purchases
    FOR EACH ROW EXECUTE FUNCTION public.aiu_guard_field_supply_purchases();
DROP TRIGGER IF EXISTS aiu_field_supply_purchases_truncate_guard ON public.aiu_field_supply_purchases;
CREATE TRIGGER aiu_field_supply_purchases_truncate_guard BEFORE TRUNCATE ON public.aiu_field_supply_purchases
    FOR EACH STATEMENT EXECUTE FUNCTION public.aiu_guard_field_supply_purchases();

-- ---------------------------------------------------------------------
-- 3. 내부: 작전의 구매 상태 JSON
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_field_supply_state(p_run uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $fn$
    SELECT jsonb_build_object(
        'spent', coalesce(sum(x.price), 0),
        'claimed_earned', coalesce(max(x.claimed_earned), 0),
        'bought', coalesce(jsonb_agg(x.offer_id ORDER BY x.created_at) FILTER (WHERE x.offer_id IS NOT NULL), '[]'::jsonb),
        'purchases', coalesce(jsonb_agg(jsonb_build_object('offer_id', x.offer_id, 'price', x.price, 'at', x.seconds)
                                        ORDER BY x.created_at) FILTER (WHERE x.offer_id IS NOT NULL), '[]'::jsonb))
    FROM public.aiu_field_supply_purchases x WHERE x.run_id = p_run
$fn$;

-- ---------------------------------------------------------------------
-- 4. RPC: 구매
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_field_supply_purchase(
    p_run uuid, p_request uuid, p_offer text, p_earned integer,
    p_seconds integer, p_kills integer, p_bosses integer, p_level integer, p_run_credits bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE
    u        uuid := auth.uid();
    r        public.aiu_run_audit%ROWTYPE;
    snap     public.aiu_combat_run_snapshots%ROWTYPE;
    o        public.aiu_field_supply_offers%ROWTYPE;
    dup      public.aiu_field_supply_purchases%ROWTYPE;
    prev     public.aiu_field_supply_purchases%ROWTYPE;
    cp       record;
    v_elapsed numeric;
    v_boss_cap integer;
    v_waves   integer;
    v_cap     bigint;
    v_spent   integer;
BEGIN
    -- 01. 인증, 입력 범위
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF num_nulls(p_run, p_request, p_offer, p_earned, p_seconds, p_kills, p_bosses, p_level, p_run_credits) > 0
       OR p_earned < 0 OR p_seconds NOT BETWEEN 0 AND 604800 OR p_kills < 0 OR p_bosses < 0
       OR p_level < 1 OR p_run_credits < 0 THEN
        RAISE EXCEPTION 'Invalid field supply request';
    END IF;

    -- 02. 계정 잠금 (전투 정산과 같은 키) → 같은 계정의 구매·정산·체크포인트가 동시에 처리되지 않는다
    PERFORM pg_advisory_xact_lock(hashtextextended(u::text, 401));
    IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

    -- 03. 같은 요청 재전송: 같은 내용이면 이전 결과, 다르면 거부
    SELECT * INTO dup FROM public.aiu_field_supply_purchases WHERE user_id = u AND request_id = p_request;
    IF FOUND THEN
        IF dup.run_id IS DISTINCT FROM p_run OR dup.offer_id IS DISTINCT FROM p_offer OR dup.claimed_earned IS DISTINCT FROM p_earned THEN
            RAISE EXCEPTION 'Field supply request payload mismatch';
        END IF;
        RETURN jsonb_build_object('success', true, 'duplicate', true, 'run_id', p_run, 'offer_id', dup.offer_id,
                                  'price', dup.price, 'balance', p_earned - (public.aiu_field_supply_state(p_run)->>'spent')::integer)
               || public.aiu_field_supply_state(p_run);
    END IF;

    -- 04. 본인 서버 작전, 진행 중만 (다른 계정 작전 ID는 '없음')
    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    SELECT * INTO snap FROM public.aiu_combat_run_snapshots WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Server-managed combat required'; END IF;
    IF r.status IS DISTINCT FROM 'open' OR r.finished_at IS NOT NULL THEN
        RAISE EXCEPTION 'Combat session is not open';
    END IF;

    -- 05. 상품, 1/1
    SELECT * INTO o FROM public.aiu_field_supply_offers WHERE offer_id = p_offer AND active;
    IF NOT FOUND THEN RAISE EXCEPTION 'Unknown field supply offer'; END IF;
    IF EXISTS (SELECT 1 FROM public.aiu_field_supply_purchases WHERE run_id = p_run AND offer_id = p_offer) THEN
        RAISE EXCEPTION 'Field supply already purchased';
    END IF;

    -- 06. 진행 증거 검사: 종료 보고·체크포인트와 같은 기준
    v_elapsed := extract(epoch FROM clock_timestamp() - r.started_at);
    v_boss_cap := CASE r.operation WHEN 'rush' THEN 5 WHEN 'endless' THEN greatest(0, p_seconds / 300 + 1) ELSE 3 END;
    IF p_seconds > v_elapsed + 10
       OR p_kills::bigint > 100 + p_seconds::bigint * 100
       OR p_bosses > v_boss_cap
       OR p_level::bigint > 100 + p_kills::bigint * 10
       OR p_run_credits > coalesce((snap.policy_limits->>'credits')::bigint, -1) THEN
        RAISE EXCEPTION 'Field supply progress rejected';
    END IF;

    -- 07. 역행 금지: 이전 구매 증거, 마지막 체크포인트(30R)보다 줄어들면 거부
    SELECT * INTO prev FROM public.aiu_field_supply_purchases WHERE run_id = p_run ORDER BY created_at DESC LIMIT 1;
    IF FOUND AND (p_seconds < prev.seconds OR p_kills < prev.kills OR p_bosses < prev.bosses OR p_level < prev.level
                  OR p_run_credits < prev.run_credits OR p_earned < prev.claimed_earned) THEN
        RAISE EXCEPTION 'Field supply progress regression';
    END IF;
    SELECT c.seconds, c.kills, c.bosses, c.level, c.run_credits INTO cp
      FROM public.aiu_combat_checkpoints c WHERE c.run_id = p_run ORDER BY c.seq DESC LIMIT 1;
    IF FOUND AND (p_seconds < cp.seconds OR p_kills < cp.kills OR p_bosses < cp.bosses OR p_level < cp.level
                  OR p_run_credits < cp.run_credits) THEN
        RAISE EXCEPTION 'Field supply progress regression';
    END IF;

    -- 08. 보유 보급권 주장값 상한
    v_waves := CASE r.operation WHEN 'endless' THEN p_seconds / 300 + 1 ELSE 2 END;
    v_cap := (p_kills::bigint * 8 + p_bosses::bigint * 100) / 90 + 8::bigint * v_waves;
    IF p_earned > v_cap THEN RAISE EXCEPTION 'Field supply balance rejected'; END IF;

    -- 09. 잔액
    SELECT coalesce(sum(price), 0) INTO v_spent FROM public.aiu_field_supply_purchases WHERE run_id = p_run;
    IF v_spent + o.price > p_earned THEN RAISE EXCEPTION 'Insufficient field supply'; END IF;

    -- 10. 기록
    INSERT INTO public.aiu_field_supply_purchases
        (run_id, user_id, request_id, offer_id, price, claimed_earned, spent_after,
         seconds, kills, bosses, level, run_credits, server_elapsed)
    VALUES (p_run, u, p_request, p_offer, o.price, p_earned, v_spent + o.price,
            p_seconds, p_kills, p_bosses, p_level, p_run_credits, v_elapsed);

    RETURN jsonb_build_object('success', true, 'duplicate', false, 'run_id', p_run, 'offer_id', p_offer,
                              'price', o.price, 'balance', p_earned - v_spent - o.price)
           || public.aiu_field_supply_state(p_run);
END $fn$;

-- ---------------------------------------------------------------------
-- 5. RPC: 구매 기록 조회 (재접속·이어하기 복원)
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.aiu_field_supply_status(p_run uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $fn$
DECLARE u uuid := auth.uid(); r public.aiu_run_audit%ROWTYPE;
BEGIN
    IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_run IS NULL THEN RAISE EXCEPTION 'Invalid combat session'; END IF;
    SELECT * INTO r FROM public.aiu_run_audit WHERE run_id = p_run AND user_id = u;
    IF NOT FOUND THEN RAISE EXCEPTION 'Combat session not found'; END IF;
    RETURN jsonb_build_object('success', true, 'run_id', p_run, 'open', r.status = 'open' AND r.finished_at IS NULL,
        'offers', (SELECT jsonb_agg(jsonb_build_object('offer_id', offer_id, 'price', price) ORDER BY sort)
                     FROM public.aiu_field_supply_offers WHERE active))
        || public.aiu_field_supply_state(p_run);
END $fn$;

-- ---------------------------------------------------------------------
-- 6. 권한
-- ---------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.aiu_guard_field_supply_purchases(), public.aiu_field_supply_state(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION
    public.aiu_field_supply_purchase(uuid, uuid, text, integer, integer, integer, integer, integer, bigint),
    public.aiu_field_supply_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION
    public.aiu_field_supply_purchase(uuid, uuid, text, integer, integer, integer, integer, integer, bigint),
    public.aiu_field_supply_status(uuid) TO authenticated;
COMMIT;

SELECT
    (SELECT count(*) FROM public.aiu_field_supply_offers WHERE active) AS offers,
    (SELECT sum(price) FROM public.aiu_field_supply_offers WHERE active) AS catalog_total,
    has_function_privilege('authenticated', 'public.aiu_field_supply_purchase(uuid,uuid,text,integer,integer,integer,integer,integer,bigint)', 'EXECUTE') AS purchase_callable,
    NOT has_function_privilege('anon', 'public.aiu_field_supply_purchase(uuid,uuid,text,integer,integer,integer,integer,integer,bigint)', 'EXECUTE') AS anon_blocked,
    NOT has_table_privilege('authenticated', 'public.aiu_field_supply_purchases', 'SELECT') AS ledger_private,
    NOT has_function_privilege('authenticated', 'public.aiu_field_supply_state(uuid)', 'EXECUTE') AS state_internal;
