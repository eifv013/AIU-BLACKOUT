-- =====================================================================
-- 20G-P1B_SETTLEMENT_POLICY_PIN  (20G-P1 다음에 설치)
-- 정산 경로에서 '현재 규칙'을 보던 나머지 3곳도 출격 때 잡은 버전(이력)을 보게 한다.
--   aiu_settle_server_combat 17단계 : 현재 규칙과 같아야 정산 → 이력의 해당 버전(회수 안 됨)과 같으면 정산
--   aiu_apply_combat_settlement 10단계: 현재 규칙의 버전/상한 → 이력의 해당 버전 상한 사용
--   aiu_run_report_internal         : 보고에 적는 규칙 버전 = 현재 규칙 버전 → 출격 스냅샷의 버전
-- 계산식과 상한 값은 바뀌지 않는다. 원본은 aiu_combat_function_backups '20G-P1B'에 보관.
-- =====================================================================
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '60s';
DO $patch$
DECLARE
    v_sig regprocedure; v_def text; v_a int; v_b int; v_new text; v_m text[];
BEGIN
    -- A. aiu_settle_server_combat 17단계
    SELECT p.oid::regprocedure INTO STRICT v_sig FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname='aiu_settle_server_combat';
    v_def := pg_get_functiondef(v_sig);
    IF position('20G-P1B' in v_def) = 0 THEN
        v_a := position('-- 17. REQUIRE UNCHANGED ACTIVE POLICY' in v_def);
        v_b := position('-- 18. APPLY SERVER CALCULATED REWARDS' in v_def);
        IF v_a = 0 OR v_b <= v_a THEN RAISE EXCEPTION '20G-P1B: settle step 17 anchor not found'; END IF;
        INSERT INTO public.aiu_combat_function_backups VALUES ('20G-P1B', v_sig::text, v_def, clock_timestamp());
        v_new := left(v_def, v_a - 1)
              || '-- 17. REQUIRE POLICY VERSION PINNED AT SORTIE (20G-P1B)' || E'\n'
              || '        PERFORM 1 FROM public.aiu_combat_reward_policy_history AS h' || E'\n'
              || '        WHERE h.operation = v_snapshot.operation AND h.sector = v_snapshot.sector AND h.difficulty = v_snapshot.difficulty' || E'\n'
              || '          AND h.policy_version = v_snapshot.policy_version AND h.limits = v_snapshot.policy_limits AND NOT h.revoked' || E'\n'
              || '        FOR SHARE;' || E'\n'
              || '        IF NOT FOUND THEN' || E'\n'
              || '            RAISE EXCEPTION ''Combat reward policy changed'';' || E'\n'
              || '        END IF;' || E'\n\n'
              || '        ' || substr(v_def, v_b);
        EXECUTE v_new;
    END IF;

    -- B. aiu_apply_combat_settlement 10단계
    SELECT p.oid::regprocedure INTO STRICT v_sig FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname='aiu_apply_combat_settlement';
    v_def := pg_get_functiondef(v_sig);
    IF position('20G-P1B' in v_def) = 0 THEN
        v_a := position('-- 10. ACTIVE REWARD POLICY' in v_def);
        v_b := position('-- 11. REWARD VALIDATION' in v_def);
        IF v_a = 0 OR v_b <= v_a THEN RAISE EXCEPTION '20G-P1B: apply step 10 anchor not found'; END IF;
        IF position('''Combat policy mismatch''' in substr(v_def, v_a, v_b - v_a)) = 0 THEN RAISE EXCEPTION '20G-P1B: apply step 10 content changed'; END IF;
        INSERT INTO public.aiu_combat_function_backups VALUES ('20G-P1B', v_sig::text, v_def, clock_timestamp());
        v_new := left(v_def, v_a - 1)
              || '-- 10. REWARD POLICY PINNED BY VERSION (20G-P1B)' || E'\n'
              || '    SELECT * INTO cfg FROM public.aiu_combat_reward_policy' || E'\n'
              || '    WHERE operation = r.operation AND sector = r.sector AND difficulty = r.difficulty FOR SHARE;' || E'\n'
              || '    IF NOT FOUND THEN RAISE EXCEPTION ''Reward policy unavailable''; END IF;' || E'\n'
              || '    SELECT (h.limits->>''credits'')::bigint, (h.limits->>''cores'')::bigint, (h.limits->>''alloy'')::bigint,' || E'\n'
              || '           (h.limits->>''tacticalData'')::bigint, (h.limits->>''residualCore'')::bigint' || E'\n'
              || '      INTO cfg.max_credits, cfg.max_cores, cfg.max_alloy, cfg.max_data, cfg.max_residual' || E'\n'
              || '      FROM public.aiu_combat_reward_policy_history h' || E'\n'
              || '     WHERE h.operation = r.operation AND h.sector = r.sector AND h.difficulty = r.difficulty' || E'\n'
              || '       AND h.policy_version = p_policy_version AND NOT h.revoked' || E'\n'
              || '       FOR SHARE;' || E'\n'
              || '    IF NOT FOUND THEN RAISE EXCEPTION ''Reward policy changed''; END IF;' || E'\n'
              || '    cfg.policy_version := p_policy_version;' || E'\n'
              || '    IF (r.report->>''reward_policy_version'')::bigint IS DISTINCT FROM p_policy_version THEN' || E'\n'
              || '        RAISE EXCEPTION ''Combat policy mismatch'';' || E'\n'
              || '    END IF;' || E'\n\n'
              || '    ' || substr(v_def, v_b);
        EXECUTE v_new;
    END IF;

    -- C. aiu_run_report_internal: 보고에 적는 규칙 버전 = 스냅샷 버전
    SELECT p.oid::regprocedure INTO STRICT v_sig FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname='aiu_run_report_internal';
    v_def := pg_get_functiondef(v_sig);
    IF position('20G-P1B' in v_def) = 0 THEN
        v_m := regexp_match(v_def, '\(\s*select policy_version\s+from public\.aiu_combat_reward_policy\s+where operation=r\.operation.*?snap\.user_id = u\s*\)\s*\)', 'i');
        IF v_m IS NULL THEN RAISE EXCEPTION '20G-P1B: report version anchor not found'; END IF;
        IF (length(v_def) - length(replace(v_def, v_m[1], ''))) / length(v_m[1]) <> 1 THEN RAISE EXCEPTION '20G-P1B: report anchor not unique'; END IF;
        INSERT INTO public.aiu_combat_function_backups VALUES ('20G-P1B', v_sig::text, v_def, clock_timestamp());
        v_new := replace(v_def, v_m[1],
            '( /* 20G-P1B: 출격 스냅샷의 규칙 버전 */ select snap.policy_version from public.aiu_combat_run_snapshots as snap where snap.run_id = r.run_id and snap.user_id = u )');
        EXECUTE v_new;
    END IF;
END $patch$;
SELECT
  position('20G-P1B' in pg_get_functiondef((SELECT oid FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname='aiu_settle_server_combat'))) > 0 AS settle_patched,
  position('20G-P1B' in pg_get_functiondef((SELECT oid FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname='aiu_apply_combat_settlement'))) > 0 AS apply_patched,
  position('20G-P1B' in pg_get_functiondef((SELECT oid FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname='aiu_run_report_internal'))) > 0 AS report_patched,
  (SELECT count(*) FROM public.aiu_combat_function_backups WHERE migration_key='20G-P1B') AS backups;
COMMIT;
