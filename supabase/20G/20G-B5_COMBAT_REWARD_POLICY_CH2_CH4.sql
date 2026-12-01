-- =====================================================================
-- 20G-B5_COMBAT_REWARD_POLICY_CH2_CH4  (설치, 꺼진 상태)
-- 20G-B1은 CH.01(구역 0~4)만 만들었다. 게임에는 구역이 20개(CH.01~04) 있고 서버도 0~19를 받는다.
-- 규칙이 없는 구역 5~19는 서버 전환 계정이 출격하면 'Reward policy unavailable'로 막힌다.
-- 같은 기준(계산식 최대값 x 1.2, 올림)으로 6개 작전 x 구역 5~19 x 난이도 0~2 = 270개를 꺼진 상태로 추가한다.
-- 구역별 시간은 서버 보고 검증(aiu_run_report_internal)의 20개 배열과 동일.
-- 다음: 20G-B2(검증, 360개) -> 20G-B6(켜기). 되돌리기: 20G-B6-ROLLBACK
-- =====================================================================
BEGIN;

SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';

WITH grid AS (
    SELECT o.operation, s.sector, d.difficulty
    FROM unnest(ARRAY['campaign','endless','rush','emergency','classified','exploration']) AS o(operation)
    CROSS JOIN generate_series(5, 19) AS s(sector)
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
                ELSE (ARRAY[600,900,1200,720,900,900,900,720,900,1200,900,900,720,900,1200,900,900,1200,1200,1200])[g.sector + 1]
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
