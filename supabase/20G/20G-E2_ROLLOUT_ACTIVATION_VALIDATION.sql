-- =====================================================================
-- 20G-E2_ROLLOUT_ACTIVATION_VALIDATION  (검증, 마지막에 ROLLBACK)
-- 임시 사용자(…@invalid.test)를 만들어 전환 RPC의 모든 경우를 확인한다. 실제 계정은 전환하지 않는다.
-- =====================================================================
BEGIN;
CREATE TEMP TABLE t_e2 (k text PRIMARY KEY, passed boolean NOT NULL, detail text) ON COMMIT DROP;
GRANT ALL ON t_e2 TO authenticated;
DO $test$
#variable_conflict use_variable
DECLARE
    v_p1 uuid := gen_random_uuid();   -- 일반 플레이어
    v_p2 uuid := gen_random_uuid();   -- 기존 방식 연구 진행 중인 플레이어
    v_admin uuid := gen_random_uuid(); -- 관리자 역할
    v_ver bigint;
    v_r jsonb;
    v_err text;
    v_before_activated bigint := (SELECT count(*) FROM public.aiu_combat_server_activation);
    v_good jsonb := '{"profile":{"credits":500,"damage":0,"health":0,"speed":0,"clears":0},"progression":{"owned":["nightfall"],"researchJobs":[],"records":[],"sectorUnlocked":2,"agentClears":{"nightfall":{"0:0":true}}}}';
BEGIN
    INSERT INTO auth.users(id, aud, role, email) VALUES
        (v_p1, 'authenticated','authenticated','rollout-p1-'||v_p1||'@invalid.test'),
        (v_p2, 'authenticated','authenticated','rollout-p2-'||v_p2||'@invalid.test'),
        (v_admin, 'authenticated','authenticated','rollout-ad-'||v_admin||'@invalid.test');
    INSERT INTO public.aiu_account_roles(user_id, role, ranking_excluded) VALUES (v_p1,'player',false),(v_p2,'player',false),(v_admin,'admin',true)
        ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
    INSERT INTO public.player_saves(user_id, save_data, game_version) VALUES
        (v_p1, v_good, '3.4.3.1'),
        (v_p2, jsonb_set(v_good, '{progression,researchJobs}', '[{"id":"damage","slot":0,"level":1,"total":60,"remaining":60,"updated":0}]'), '3.4.3.1'),
        (v_admin, v_good, '3.4.3.1');

    -- 1. 스위치 꺼짐
    PERFORM set_config('request.jwt.claim.sub', v_p1::text, true);
    SELECT save_version INTO v_ver FROM public.player_saves WHERE user_id = v_p1;
    EXECUTE 'SET LOCAL ROLE authenticated';
    v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver);
    EXECUTE 'RESET ROLE';
    INSERT INTO t_e2 VALUES ('01_switch_off_no_activation', v_r->>'reason' = 'rollout_disabled' AND NOT EXISTS (SELECT 1 FROM public.aiu_combat_server_activation WHERE user_id = v_p1), v_r::text);

    UPDATE public.aiu_combat_rollout_control SET enabled = true WHERE id = 1;   -- 이 트랜잭션 안에서만

    -- 2. 옛 버전
    EXECUTE 'SET LOCAL ROLE authenticated';
    v_r := public.aiu_activate_my_combat_server('4.0.3', v_ver);
    EXECUTE 'RESET ROLE';
    INSERT INTO t_e2 VALUES ('02_old_client_no_activation', v_r->>'reason' = 'client_outdated', v_r::text);

    -- 3. 버전 불일치
    EXECUTE 'SET LOCAL ROLE authenticated';
    BEGIN v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver - 1); v_err := 'NOT BLOCKED';
    EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
    EXECUTE 'RESET ROLE';
    INSERT INTO t_e2 VALUES ('03_stale_version_rejected', v_err = 'Save version conflict', v_err);

    -- 4. 정상 전환
    EXECUTE 'SET LOCAL ROLE authenticated';
    v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver);
    EXECUTE 'RESET ROLE';
    INSERT INTO t_e2 VALUES
        ('04_player_activated', v_r->>'activated' = 'true' AND v_r->>'already' = 'false', v_r::text),
        ('05_backup_saved', EXISTS (SELECT 1 FROM public.aiu_save_migration_backup b WHERE b.user_id = v_p1 AND b.save_version = v_ver AND b.save_data = v_good), NULL),
        ('06_progress_baseline', EXISTS (SELECT 1 FROM public.aiu_combat_legacy_progression l WHERE l.user_id = v_p1 AND l.unlocked_sector = 2 AND l.source_save_version = v_ver), NULL),
        ('07_managed_registered', EXISTS (SELECT 1 FROM public.aiu_server_managed_accounts m WHERE m.user_id = v_p1), NULL),
        ('08_save_unchanged', (SELECT save_data = v_good AND save_version = v_ver FROM public.player_saves WHERE user_id = v_p1), NULL);

    -- 5. 다시 호출
    EXECUTE 'SET LOCAL ROLE authenticated';
    v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver);
    EXECUTE 'RESET ROLE';
    INSERT INTO t_e2 VALUES ('09_second_call_already', v_r->>'already' = 'true', v_r::text);

    -- 6. 기존 방식 연구 진행 중
    PERFORM set_config('request.jwt.claim.sub', v_p2::text, true);
    SELECT save_version INTO v_ver FROM public.player_saves WHERE user_id = v_p2;
    EXECUTE 'SET LOCAL ROLE authenticated';
    v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver);
    EXECUTE 'RESET ROLE';
    INSERT INTO t_e2 VALUES ('10_legacy_research_waits', v_r->>'reason' = 'legacy_research_pending' AND NOT EXISTS (SELECT 1 FROM public.aiu_combat_server_activation WHERE user_id = v_p2), v_r::text);

    -- 7. 관리자 제외
    PERFORM set_config('request.jwt.claim.sub', v_admin::text, true);
    SELECT save_version INTO v_ver FROM public.player_saves WHERE user_id = v_admin;
    EXECUTE 'SET LOCAL ROLE authenticated';
    v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver);
    EXECUTE 'RESET ROLE';
    INSERT INTO t_e2 VALUES ('11_admin_excluded', v_r->>'reason' = 'role_not_eligible', v_r::text);

    -- 9. 옛 방식(기록 전용) 전투가 열린 채 남은 플레이어도 전환됨
    DECLARE v_p3 uuid := gen_random_uuid(); BEGIN
        INSERT INTO auth.users(id, aud, role, email) VALUES (v_p3,'authenticated','authenticated','rollout-p3-'||v_p3||'@invalid.test');
        INSERT INTO public.aiu_account_roles(user_id, role, ranking_excluded) VALUES (v_p3,'player',false) ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
        INSERT INTO public.player_saves(user_id, save_data, game_version) VALUES (v_p3, v_good, '3.4.3.1');
        INSERT INTO public.aiu_run_audit(user_id, request_id, agent, operation, sector, difficulty, status) VALUES (v_p3, gen_random_uuid(), 'nightfall', 'campaign', 0, 0, 'open');
        PERFORM set_config('request.jwt.claim.sub', v_p3::text, true);
        SELECT save_version INTO v_ver FROM public.player_saves WHERE user_id = v_p3;
        EXECUTE 'SET LOCAL ROLE authenticated';
        v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver);
        EXECUTE 'RESET ROLE';
        INSERT INTO t_e2 VALUES ('13_stale_legacy_run_not_blocking', v_r->>'activated' = 'true', v_r::text);
    END;

    -- 10. 진행 중인 서버 전투가 있으면 전환하지 않음
    DECLARE v_p4 uuid := gen_random_uuid(); v_run uuid := gen_random_uuid(); BEGIN
        INSERT INTO auth.users(id, aud, role, email) VALUES (v_p4,'authenticated','authenticated','rollout-p4-'||v_p4||'@invalid.test');
        INSERT INTO public.aiu_account_roles(user_id, role, ranking_excluded) VALUES (v_p4,'player',false) ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
        INSERT INTO public.player_saves(user_id, save_data, game_version) VALUES (v_p4, v_good, '3.4.3.1');
        SELECT save_version INTO v_ver FROM public.player_saves WHERE user_id = v_p4;
        INSERT INTO public.aiu_run_audit(run_id, user_id, request_id, agent, operation, sector, difficulty, status) VALUES (v_run, v_p4, gen_random_uuid(), 'nightfall', 'campaign', 0, 0, 'open');
        INSERT INTO public.aiu_combat_run_snapshots(run_id, user_id, agent, operation, sector, difficulty, source_save_version, reward_bonus, policy_version, policy_limits)
            VALUES (v_run, v_p4, 'nightfall', 'campaign', 0, 0, v_ver, '{}', 1, '{}');
        PERFORM set_config('request.jwt.claim.sub', v_p4::text, true);
        -- 계정 잠금 단계(aiu_require_combat_idle)에서 먼저 오류로 막힌다
        EXECUTE 'SET LOCAL ROLE authenticated';
        BEGIN v_r := public.aiu_activate_my_combat_server('4.1.0', v_ver); v_err := 'NOT BLOCKED';
        EXCEPTION WHEN OTHERS THEN v_err := SQLERRM; END;
        EXECUTE 'RESET ROLE';
        INSERT INTO t_e2 VALUES ('14_server_combat_open_waits', v_err = 'Server combat transaction in progress' AND NOT EXISTS (SELECT 1 FROM public.aiu_combat_server_activation WHERE user_id = v_p4), v_err);
    END;

    -- 8. 실제 계정은 그대로
    INSERT INTO t_e2 VALUES ('12_real_accounts_untouched',
        (SELECT count(*) FROM public.aiu_combat_server_activation a JOIN auth.users u ON u.id = a.user_id WHERE u.email NOT LIKE 'rollout-%@invalid.test') = v_before_activated, NULL);
END;
$test$;
SELECT count(*) AS total_tests, count(*) FILTER (WHERE passed) AS passed_tests,
       coalesce(string_agg(k || ': ' || coalesce(detail,''), ' | ') FILTER (WHERE NOT passed), '없음') AS failed
FROM t_e2;
ROLLBACK;
