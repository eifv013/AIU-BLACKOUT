-- =====================================================================
-- 20G-B3-ROLLBACK  (되돌리기용, 문제가 생겼을 때만 실행)
-- 20G-B1에서 추가한 89개 규칙을 끈다. 원래 있던 정규 격리 0/0 규칙은 그대로 켜 둔다.
-- 이미 시작된 전투는 시작 시점의 상한을 따로 보관하므로 영향받지 않는다.
-- =====================================================================
BEGIN;
UPDATE public.aiu_combat_reward_policy
SET enabled = false, updated_at = clock_timestamp()
WHERE NOT (operation = 'campaign' AND sector = 0 AND difficulty = 0);
SELECT count(*) FILTER (WHERE enabled) AS enabled_policies FROM public.aiu_combat_reward_policy;
COMMIT;
