-- =====================================================================
-- 20G-B3_COMBAT_REWARD_POLICY_ENABLE  (설치)
-- 20G-B2에서 89개 모두 검증 통과(534/534) 후, 꺼져 있던 규칙을 켠다.
-- 되돌리기: 20G-B3-ROLLBACK_COMBAT_REWARD_POLICY_DISABLE.sql
-- =====================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
UPDATE public.aiu_combat_reward_policy
SET enabled = true, updated_at = clock_timestamp()
WHERE NOT enabled
  AND policy_version = 1
  AND NOT (operation = 'campaign' AND sector = 0 AND difficulty = 0);
SELECT count(*) AS total_policies, count(*) FILTER (WHERE enabled) AS enabled_policies FROM public.aiu_combat_reward_policy;
COMMIT;
