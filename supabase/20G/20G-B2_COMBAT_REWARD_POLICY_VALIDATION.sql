-- =====================================================================
-- 20G-B2_COMBAT_REWARD_POLICY_VALIDATION  (조회 전용)
-- 새로 넣은 89개 규칙마다, 서버의 실제 보상 계산 함수에
-- '최대 가정' 입력(시간 상한, 초당 30처치, 보스 상한, 보너스 최대, 승리)을 넣어
-- 계산 결과가 상한 이하인지 확인한다. 핵 연구 4단계(확률 보너스)와 5단계 모두 검사.
-- 또 보통 플레이(초당 3처치, 보스 상한, 보너스 0)도 당연히 통과하는지 확인한다.
-- =====================================================================
WITH p AS (
    SELECT *
    FROM public.aiu_combat_reward_policy   -- 20G-B4 이후 기존 0/0 규칙도 같은 기준이라 90개 전부 검사
),
inp AS (
    SELECT p.*,
           (CASE p.operation WHEN 'rush' THEN 300 WHEN 'emergency' THEN 300 WHEN 'classified' THEN 600
                             WHEN 'exploration' THEN 600 WHEN 'endless' THEN 21600
                             ELSE (ARRAY[600,900,1200,720,900,900,900,720,900,1200,900,900,720,900,1200,900,900,1200,1200,1200])[p.sector + 1] END + 10) AS v_sec,
           (p.operation <> 'endless') AS v_win
    FROM p
),
inp2 AS (
    SELECT i.*,
           i.v_sec * 30 AS v_kills,
           CASE i.operation WHEN 'rush' THEN 5 WHEN 'endless' THEN i.v_sec / 300 + 1 ELSE 3 END AS v_boss
    FROM inp i
),
calc AS (
    SELECT c.*,
           -- 전투 중 크레딧 최대 가정 (20G-B1과 동일)
           (c.v_kills / 25) * 5 + c.v_boss * 45 + 60 + (c.v_sec / 30) * 20 + (c.v_sec / 10) * 12 + (c.v_sec / 60) * 15 + (c.v_kills / 50) * 3 AS v_rc,
           public.aiu_calculate_combat_materials(c.operation, c.sector, c.difficulty, c.v_boss, c.v_kills, c.v_sec, c.v_win) AS v_mat
    FROM inp2 c
),
res AS (
    SELECT r.operation, r.sector, r.difficulty, r.max_credits, r.max_cores, r.max_alloy, r.max_data, r.max_residual,
           public.aiu_calculate_combat_currency(r.difficulty, r.v_kills, r.v_sec, r.v_win, r.v_rc, r.v_boss, r.v_boss, 10, 5, 10) AS cur5,
           public.aiu_calculate_combat_currency(r.difficulty, r.v_kills, r.v_sec, r.v_win, r.v_rc, r.v_boss, r.v_boss, 10, 4, 10) AS cur4,
           public.aiu_calculate_combat_currency(r.difficulty, r.v_sec * 3, r.v_sec, r.v_win, (r.v_sec * 3 / 25) * 5, r.v_boss, 0, 0, 0, 0) AS cur_normal,
           r.v_mat,
           public.aiu_calculate_residual_bonus((r.v_mat->>'residualCoreBase')::bigint, r.v_win, 10, 0) AS v_res
    FROM calc r
),
chk AS (
    SELECT r.*,
           (r.cur5->>'credits')::bigint <= r.max_credits                    AS credits_ok,
           greatest((r.cur5->>'cores')::bigint, (r.cur4->>'cores')::bigint + 1) <= r.max_cores AS cores_ok,
           (r.v_mat->>'alloy')::bigint <= r.max_alloy                        AS alloy_ok,
           (r.v_mat->>'tacticalData')::bigint <= r.max_data                  AS data_ok,
           r.v_res <= r.max_residual                                         AS residual_ok,
           (r.cur_normal->>'credits')::bigint <= r.max_credits               AS normal_play_ok
    FROM res r
)
SELECT count(*)                                                                         AS policies_checked,
       count(*) FILTER (WHERE credits_ok AND cores_ok AND alloy_ok AND data_ok AND residual_ok AND normal_play_ok) AS policies_passed,
       count(*) * 6                                                                     AS checks_total,
       sum((credits_ok)::int + (cores_ok)::int + (alloy_ok)::int + (data_ok)::int + (residual_ok)::int + (normal_play_ok)::int) AS checks_passed,
       coalesce(string_agg(operation || ' ' || sector || '/' || difficulty, ', ')
                FILTER (WHERE NOT (credits_ok AND cores_ok AND alloy_ok AND data_ok AND residual_ok AND normal_play_ok)), '없음') AS failed,
       max(round(100.0 * (cur5->>'credits')::numeric / max_credits, 1))                 AS max_credit_usage_pct,
       (SELECT count(*) FROM public.aiu_combat_reward_policy WHERE enabled)             AS currently_enabled
FROM chk;
