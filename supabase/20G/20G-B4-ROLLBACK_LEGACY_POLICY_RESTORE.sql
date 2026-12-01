-- 20G-B4 되돌리기: 정규 격리 0/0 상한을 원래 임시값으로
BEGIN;
UPDATE public.aiu_combat_reward_policy SET max_credits=100000, max_cores=100, max_alloy=100, max_data=100, max_residual=100
WHERE operation='campaign' AND sector=0 AND difficulty=0;
COMMIT;
