-- =====================================================================
-- 20G-B1_COMBAT_REWARD_POLICY_EXPANSION  (설치, 처음에는 꺼진 상태)
-- 서버 전환 계정이 모든 작전에 출격할 수 있도록 전투 보상 상한 규칙을 채운다.
-- 6개 작전 × 구역 0~4 × 난이도 0~2 = 90개 중, 이미 있는 1개(정규 격리 0/0)를 뺀 89개.
--
-- 상한 = 서버 보상 계산식(formula 1)에 아래 '최대 가정'을 넣은 값 × 1.2, 올림.
--   시간      : 작전 제한 시간 + 10초 (무한 격리는 6시간 = 21600초로 가정)
--   처치 수   : 초당 30마리
--   보스 수   : 서버 보고 검증 한도와 동일 (근원체 연속 토벌 5, 무한 격리 시간/300+1, 그 외 3)
--   보너스    : 연구 크레딧 +50%(10단계), 작전사령실 +20%(10단계), 핵 연구 5단계, 잔류핵 정제 10단계
--   전투 중 크레딧(run_credits): 콤보(처치 25마다 +5), 보스 +25, 최종 보스 +60, 보스 상자 +20,
--               정예 상자 30초마다 +20, 데이터 칩 10초마다 +12, 유물 포기 60초마다 +15, 레벨업 보급 +3
--   승리 보너스는 승리 가능한 작전에만 적용 (무한 격리는 승리 없음)
-- 기존 규칙(정규 격리 0/0)은 건드리지 않는다 (ON CONFLICT DO NOTHING).
-- =====================================================================

BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

WITH grid AS (
    SELECT o.operation, s.sector, d.difficulty
    FROM unnest(ARRAY['campaign','endless','rush','emergency','classified','exploration']) AS o(operation)
    CROSS JOIN generate_series(0, 4) AS s(sector)
    CROSS JOIN generate_series(0, 2) AS d(difficulty)
),
assume AS (
    SELECT g.*,
           -- 작전 시간 (서버 aiu_run_report_internal 의 duration 표와 같은 값)
           (CASE g.operation
                WHEN 'rush'        THEN 300
                WHEN 'emergency'   THEN 300
                WHEN 'classified'  THEN 600
                WHEN 'exploration' THEN 600
                WHEN 'endless'     THEN 21600
                ELSE (ARRAY[600,900,1200,720,900])[g.sector + 1]
            END + 10)::numeric                                  AS v_seconds,
           (g.operation <> 'endless')                           AS v_can_win,
           (1 + g.difficulty)::numeric                          AS v_dmul,      -- 재료 난이도 배수
           (ARRAY[1.0,1.5,2.0])[g.difficulty + 1]::numeric      AS v_cmul,      -- 크레딧 난이도 배수
           (1 + g.sector / 5)::numeric                          AS v_chapter
    FROM grid g
),
peak AS (
    SELECT a.*,
           a.v_seconds * 30                                                     AS v_kills,
           CASE a.operation WHEN 'rush' THEN 5
                            WHEN 'endless' THEN floor(a.v_seconds / 300) + 1
                            ELSE 3 END::numeric                                 AS v_bosses,
           CASE WHEN a.operation = 'rush' THEN 2 ELSE 1 END::numeric            AS v_rush
    FROM assume a
),
run_credit AS (
    SELECT p.*,
           floor(p.v_kills / 25) * 5               -- 콤보
           + p.v_bosses * (25 + 20)                -- 보스 처치 + 보스 상자
           + 60                                    -- 최종 보스
           + floor(p.v_seconds / 30) * 20          -- 정예 상자
           + floor(p.v_seconds / 10) * 12          -- 데이터 칩
           + floor(p.v_seconds / 60) * 15          -- 유물 포기
           + floor(p.v_kills / 50) * 3             -- 레벨업 보급
           AS v_run_credits
    FROM peak p
),
formula AS (
    SELECT r.*,
           floor((r.v_run_credits + r.v_kills * 0.18 + r.v_seconds / 20
                  + CASE WHEN r.v_can_win THEN 50 ELSE 0 END)
                 * r.v_cmul * 1.5 * CASE WHEN r.v_can_win THEN 1.2 ELSE 1 END)          AS f_credits,
           r.v_bosses * 3 + 1                                                           AS f_cores,
           r.v_bosses * r.v_dmul * r.v_rush
             + CASE WHEN r.v_can_win THEN r.v_chapter * r.v_dmul ELSE 0 END             AS f_alloy,
           floor(least(r.v_kills, r.v_seconds * 12) / 300) + floor(r.v_seconds / 300)
             + CASE WHEN r.v_can_win THEN r.v_chapter * r.v_dmul
                      + CASE WHEN r.operation IN ('classified','exploration') THEN 3 * r.v_dmul ELSE 0 END
                    ELSE 0 END                                                          AS f_data,
           r.v_bosses * r.v_dmul * r.v_rush
             + CASE WHEN r.v_can_win THEN r.v_chapter * r.v_dmul + 1 ELSE 0 END         AS f_residual
    FROM run_credit r
)
INSERT INTO public.aiu_combat_reward_policy
    (operation, sector, difficulty, max_credits, max_cores, max_alloy, max_data, max_residual, enabled, policy_version)
SELECT f.operation, f.sector, f.difficulty,
       ceil(f.f_credits  * 1.2)::bigint,
       ceil(f.f_cores    * 1.2)::bigint,
       ceil(f.f_alloy    * 1.2)::bigint,
       ceil(f.f_data     * 1.2)::bigint,
       ceil(f.f_residual * 1.2)::bigint,
       false,          -- 꺼진 상태로 설치. 20G-B2 검증 후 20G-B3에서 켠다.
       1
FROM formula f
ON CONFLICT (operation, sector, difficulty) DO NOTHING;

-- 설치 확인
SELECT count(*)                                   AS total_policies,
       count(*) FILTER (WHERE enabled)            AS enabled_policies,
       count(*) FILTER (WHERE NOT enabled)        AS installed_disabled,
       min(max_credits) AS min_credits_cap, max(max_credits) AS max_credits_cap,
       (SELECT to_jsonb(p) FROM public.aiu_combat_reward_policy p
         WHERE operation = 'campaign' AND sector = 0 AND difficulty = 0) AS existing_campaign_0_0
FROM public.aiu_combat_reward_policy;

COMMIT;
