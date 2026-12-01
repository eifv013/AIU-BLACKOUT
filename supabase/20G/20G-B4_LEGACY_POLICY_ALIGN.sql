-- =====================================================================
-- 20G-B4_LEGACY_POLICY_ALIGN  (설치)
-- 20G-B1에서 건드리지 않은 기존 규칙(정규 격리 1구역 보통, 0/0)의 상한이 임시값(크레딧 100,000 등)으로 남아 있었다.
-- 다른 89개와 같은 기준(계산식 최대값 × 1.2, 올림)으로 맞춘다. 켜짐 상태와 규칙 번호는 그대로.
-- 되돌리기: 20G-B4-ROLLBACK (원래 값 100000/100/100/100/100)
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
UPDATE public.aiu_combat_reward_policy p
SET max_credits  = ceil(f.f_credits  * 1.2)::bigint,
    max_cores    = ceil(f.f_cores    * 1.2)::bigint,
    max_alloy    = ceil(f.f_alloy    * 1.2)::bigint,
    max_data     = ceil(f.f_data     * 1.2)::bigint,
    max_residual = ceil(f.f_residual * 1.2)::bigint
FROM formula f
WHERE p.operation = 'campaign' AND p.sector = 0 AND p.difficulty = 0
  AND f.operation = p.operation AND f.sector = p.sector AND f.difficulty = p.difficulty;
SELECT operation, sector, difficulty, max_credits, max_cores, max_alloy, max_data, max_residual, enabled
FROM public.aiu_combat_reward_policy WHERE operation = 'campaign' AND sector = 0 ORDER BY difficulty;
COMMIT;
