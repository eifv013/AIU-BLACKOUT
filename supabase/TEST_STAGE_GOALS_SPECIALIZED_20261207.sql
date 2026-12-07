-- 2026-12-07 TEST 적용 대기: 지역 특화 별 목표표 + 서버 판정 함수 교체.
-- (적용 시도 중 Supabase가 확인 질문을 보냈고 답이 없어 적용되지 않음. 사용자 확인 후 적용)
-- 내용: aiu_stage_goal_table(지역, 칸, 목표, 수치, min/max) 20지역 40행, aiu_record_stage_stars가 이 표로 판정하도록 교체, 옛 aiu_stage_goal 함수 삭제.
-- 기록 키: missions, fails, combo, elites, evo, hp, fusion, flee, bossHits, envHits, bossTime, fogElites, surgeKills, runners, revived

-- 2026-12-07 적용 완료(MCP migration test_stage_goals_specialized_20261207, test_stage_goals_no_monster_hits_20261207).
-- 몬스터, 근원체 피격(bossHits)과 남은 체력(hp) 목표는 표에서 뺌(사용자 지시). 교체 행:
-- (0,1,'elites',10,'min'),(1,1,'combo',300,'min'),(2,1,'bossTime',90,'max'),(3,1,'elites',25,'min'),
-- (6,1,'missions',2,'min'),(8,1,'combo',600,'min'),(15,1,'elites',50,'min'),(16,1,'missions',3,'min')
