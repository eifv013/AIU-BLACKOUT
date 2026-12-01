-- =====================================================================
-- 30R-D2_ALL_OPERATIONS_RECOVERY  (검증 전용, ROLLBACK)
-- 작전 6종(난이도 1)의 복귀 정산 + 새 RPC 3개의 계정 잠금(401) 확인. 기대: 9/9, 각 작전 크레딧 +888
--   888 = floor((400 + 900*0.18 + 600/20) * 1.5)   승리 보너스 없음
-- =====================================================================
BEGIN;
SET LOCAL statement_timeout = '120s';
CREATE TEMP TABLE t_o (k text, ok boolean, d text) ON COMMIT DROP;
CREATE FUNCTION pg_temp.t_call(p_user uuid, p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $f$
DECLARE v jsonb;
BEGIN
    PERFORM set_config('request.jwt.claim.sub', p_user::text, true);
    EXECUTE 'SET LOCAL ROLE authenticated'; EXECUTE p_sql INTO v; EXECUTE 'RESET ROLE';
    RETURN coalesce(v, 'null'::jsonb);
EXCEPTION WHEN OTHERS THEN EXECUTE 'RESET ROLE'; RETURN jsonb_build_object('error', SQLERRM);
END $f$;
DO $t$
#variable_conflict use_variable
DECLARE u uuid := gen_random_uuid(); v bigint; j jsonb; run uuid; c0 bigint; c1 bigint; op text; secs int; boss int;
  good jsonb := '{"profile":{"credits":1000,"damage":0,"health":0,"speed":0,"clears":0},"progression":{"owned":["nightfall"],"researchJobs":[],"records":[],"sectorUnlocked":19,"agentClears":{"nightfall":{"0:0":true,"1:0":true,"2:0":true,"3:0":true}}}}';
BEGIN
  INSERT INTO auth.users(id,aud,role,email) VALUES (u,'authenticated','authenticated','o-'||u||'@invalid.test');
  INSERT INTO public.aiu_account_roles(user_id,role,ranking_excluded,ranking_exclusion_reason,ranking_excluded_at) VALUES (u,'player',true,'TEST_ACCOUNT',now()) ON CONFLICT (user_id) DO NOTHING;
  INSERT INTO public.player_saves(user_id,save_data,game_version) VALUES (u,good,'3.4.3.1');
  UPDATE public.aiu_combat_rollout_control SET enabled=true WHERE id=1;
  SELECT save_version INTO v FROM public.player_saves WHERE user_id=u;
  PERFORM pg_temp.t_call(u, format('SELECT public.aiu_activate_my_combat_server(%L,%s)','4.1.0',v));
  FOREACH op IN ARRAY ARRAY['campaign','endless','rush','emergency','classified','exploration'] LOOP
    SELECT save_version,(save_data#>>'{profile,credits}')::bigint INTO v,c0 FROM public.player_saves WHERE user_id=u;
    j := pg_temp.t_call(u, format($q$SELECT public.aiu_run_begin_with_supplies(gen_random_uuid(),'nightfall',%L,2,1,%s,'[]')$q$, op, v));
    run := (j->>'run_id')::uuid;
    UPDATE public.aiu_run_audit SET started_at = clock_timestamp() - interval '700 seconds' WHERE run_id = run;
    secs := 600; boss := CASE op WHEN 'rush' THEN 4 ELSE 2 END;
    PERFORM pg_temp.t_call(u, format('SELECT public.aiu_combat_checkpoint_save(%L,0,1,300,500,1,10,200,0)', run));
    PERFORM pg_temp.t_call(u, format('SELECT public.aiu_combat_checkpoint_save(%L,0,2,%s,900,%s,15,400,1)', run, secs, boss));
    j := pg_temp.t_call(u, format('SELECT public.aiu_combat_recover_settle(%L,%s)', run, v));
    SELECT (save_data#>>'{profile,credits}')::bigint INTO c1 FROM public.player_saves WHERE user_id=u;
    INSERT INTO t_o VALUES (op||' 난이도 1 복귀 정산',
      j->>'settled'='true' AND j->>'recovered'='true' AND c1 > c0
      AND (SELECT prisms FROM public.aiu_combat_settlement_receipts WHERE run_id=run)=0
      AND NOT EXISTS (SELECT 1 FROM public.aiu_combat_clear_receipts WHERE run_id=run),
      'credits +'||(c1-c0)||' '||coalesce(j->>'error',''));
  END LOOP;
END $t$;
INSERT INTO t_o
SELECT 'lock401 '||p.proname, pg_get_functiondef(p.oid) LIKE '%hashtextextended(u::text, 401)%', NULL
FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.proname IN ('aiu_combat_checkpoint_save','aiu_combat_resume','aiu_combat_recover_settle');
SELECT count(*) total, count(*) FILTER (WHERE ok) passed, string_agg(k||' '||CASE WHEN ok THEN 'O' ELSE 'X' END||' '||coalesce(d,''),' | ') detail FROM t_o;
ROLLBACK;
