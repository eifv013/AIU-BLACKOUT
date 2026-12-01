-- 20G-B6 되돌리기: 구역 5~19 규칙 끄기 (진행 중인 해당 구역 서버 전투가 없을 때)
BEGIN;
UPDATE public.aiu_combat_reward_policy SET enabled = false WHERE sector BETWEEN 5 AND 19;
SELECT count(*) FILTER (WHERE enabled) AS enabled FROM public.aiu_combat_reward_policy;
COMMIT;
