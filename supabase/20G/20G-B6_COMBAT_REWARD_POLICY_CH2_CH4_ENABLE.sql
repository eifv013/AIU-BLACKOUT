-- 20G-B6: 20G-B5로 추가한 구역 5~19 규칙 270개 켜기 (20G-B2 검증 통과 후)
BEGIN;
UPDATE public.aiu_combat_reward_policy SET enabled = true WHERE sector BETWEEN 5 AND 19 AND NOT enabled;
SELECT count(*) AS total, count(*) FILTER (WHERE enabled) AS enabled FROM public.aiu_combat_reward_policy;
COMMIT;
