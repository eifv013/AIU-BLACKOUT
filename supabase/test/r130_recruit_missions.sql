-- 2026-12-16 R130 요원 영입 미션/비용 개편 (TEST 전용, Claude)
-- 1) 영입 조건: 요원별 미션 26종(겹침 없음), 서버가 세이브에서 직접 계산
-- 2) 영입 비용: 롱샷 무료, 나머지 크레딧 3,000 + 에테르(7~15) + 다른 재화 2종 각 20
-- 3) 챕터 개방 조건 제거
-- 4) 새 누적 기록: raids, supplyGained, objectsBroken, relics, envClean, fastClears, levelUps, maxLevel, branchesUsed, creditsSpent

-- 숫자 안전 변환
CREATE OR REPLACE FUNCTION public.aiu_r130_num(j jsonb)
RETURNS bigint LANGUAGE sql IMMUTABLE SET search_path TO '' AS $$
  SELECT CASE WHEN jsonb_typeof(j)='number' AND (j::text)::numeric BETWEEN 0 AND 9007199254740991
              THEN floor((j::text)::numeric)::bigint ELSE 0 END
$$;

-- 객체 안의 숫자 값 합
CREATE OR REPLACE FUNCTION public.aiu_r130_sum(j jsonb)
RETURNS bigint LANGUAGE sql IMMUTABLE SET search_path TO '' AS $$
  SELECT coalesce(sum(public.aiu_r130_num(v)),0)::bigint
  FROM jsonb_each(CASE WHEN jsonb_typeof(j)='object' THEN j ELSE '{}'::jsonb END) AS e(k,v)
$$;

-- 영입 비용표
CREATE OR REPLACE FUNCTION public.aiu_recruit_cost_r130(p_agent text)
RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path TO '' AS $$
  SELECT CASE p_agent
    WHEN 'longshot' THEN '{}'::jsonb
    WHEN 'vesper'   THEN '{"credits":3000,"cores":7,"alloy":20,"tacticalData":20}'
    WHEN 'blaze'    THEN '{"credits":3000,"cores":12,"tacticalData":20,"residualCore":20}'
    WHEN 'rampart'  THEN '{"credits":3000,"cores":13,"alloy":20,"tacticalData":20}'
    WHEN 'halo'     THEN '{"credits":3000,"cores":7,"tacticalData":20,"residualCore":20}'
    WHEN 'scanner'  THEN '{"credits":3000,"cores":10,"residualCore":20,"alloy":20}'
    WHEN 'breaker'  THEN '{"credits":3000,"cores":7,"alloy":20,"tacticalData":20}'
    WHEN 'echo'     THEN '{"credits":3000,"cores":12,"tacticalData":20,"residualCore":20}'
    WHEN 'inferno'  THEN '{"credits":3000,"cores":8,"residualCore":20,"alloy":20}'
    WHEN 'frost'    THEN '{"credits":3000,"cores":7,"alloy":20,"tacticalData":20}'
    WHEN 'anchor'   THEN '{"credits":3000,"cores":8,"tacticalData":20,"residualCore":20}'
    WHEN 'thunder'  THEN '{"credits":3000,"cores":10,"residualCore":20,"alloy":20}'
    WHEN 'vortex'   THEN '{"credits":3000,"cores":13,"alloy":20,"tacticalData":20}'
    WHEN 'requiem'  THEN '{"credits":3000,"cores":8,"tacticalData":20,"residualCore":20}'
    WHEN 'ironside' THEN '{"credits":3000,"cores":15,"residualCore":20,"alloy":20}'
    WHEN 'blackbox' THEN '{"credits":3000,"cores":9,"alloy":20,"tacticalData":20}'
    WHEN 'ghost'    THEN '{"credits":3000,"cores":12,"tacticalData":20,"residualCore":20}'
    WHEN 'judge'    THEN '{"credits":3000,"cores":9,"residualCore":20,"alloy":20}'
    WHEN 'aegis'    THEN '{"credits":3000,"cores":10,"alloy":20,"tacticalData":20}'
    WHEN 'oracle'   THEN '{"credits":3000,"cores":9,"tacticalData":20,"residualCore":20}'
    WHEN 'eclipse'  THEN '{"credits":3000,"cores":9,"residualCore":20,"alloy":20}'
    WHEN 'reaper'   THEN '{"credits":3000,"cores":9,"alloy":20,"tacticalData":20}'
    WHEN 'bolt'     THEN '{"credits":3000,"cores":9,"tacticalData":20,"residualCore":20}'
    WHEN 'phantom'  THEN '{"credits":3000,"cores":12,"residualCore":20,"alloy":20}'
    WHEN 'titan'    THEN '{"credits":3000,"cores":8,"alloy":20,"tacticalData":20}'
    WHEN 'exorcist' THEN '{"credits":3000,"cores":9,"tacticalData":20,"residualCore":20}'
    ELSE NULL END
$$;

-- 영입 미션 진행도 {"have":n,"need":n}
CREATE OR REPLACE FUNCTION public.aiu_recruit_mission_r130(p_agent text, d jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path TO '' AS $$
DECLARE
  g jsonb := coalesce(d->'progression','{}'::jsonb);
  w jsonb := coalesce(d->'profile','{}'::jsonb);
  have bigint := 0; need bigint;
BEGIN
  CASE p_agent
    WHEN 'vesper' THEN need:=8;
      SELECT count(*) INTO have FROM jsonb_each(CASE WHEN jsonb_typeof(g->'agentClears')='object' THEN g->'agentClears' ELSE '{}' END) e(k,v)
      WHERE jsonb_typeof(v)='object' AND EXISTS(SELECT 1 FROM jsonb_each(v) x(k2,v2) WHERE v2='true'::jsonb);
    WHEN 'blaze' THEN need:=10;
      SELECT coalesce(sum(public.aiu_r130_sum(v->'levels')),0) INTO have FROM jsonb_each(CASE WHEN jsonb_typeof(g->'armory')='object' THEN g->'armory' ELSE '{}' END) e(k,v);
    WHEN 'longshot' THEN need:=1; have:=public.aiu_r130_num(w->'clears');
    WHEN 'rampart' THEN need:=1200; have:=public.aiu_r130_num(g->'endlessBest');
    WHEN 'halo' THEN need:=5000; have:=public.aiu_r130_num(g->'healing');
    WHEN 'scanner' THEN need:=30; have:=public.aiu_r130_num(g->'rescues');
    WHEN 'breaker' THEN need:=40; have:=public.aiu_r130_num(g->'raids');
    WHEN 'echo' THEN need:=3;
      SELECT count(*) INTO have FROM jsonb_each(CASE WHEN jsonb_typeof(g->'mastery')='object' THEN g->'mastery' ELSE '{}' END) e(k,v)
      WHERE public.aiu_r130_num(v) >= 30450;
    WHEN 'inferno' THEN need:=5; have:=public.aiu_r130_num(g->'fastClears');
    WHEN 'frost' THEN need:=600; have:=public.aiu_r130_num(g->'levelUps');
    WHEN 'anchor' THEN need:=3000; have:=public.aiu_r130_num(g->'supplyGained');
    WHEN 'thunder' THEN need:=20;
      have:=CASE WHEN jsonb_typeof(g->'branchesUsed')='array' THEN jsonb_array_length(g->'branchesUsed') ELSE 0 END;
    WHEN 'vortex' THEN need:=10; have:=public.aiu_r130_sum(g->'hqFacilities');
    WHEN 'requiem' THEN need:=15;
      SELECT count(*) INTO have FROM jsonb_each(CASE WHEN jsonb_typeof(g->'stageStarClaims')='object' THEN g->'stageStarClaims' ELSE '{}' END) e(k,v) WHERE v='true'::jsonb;
    WHEN 'ironside' THEN need:=50000; have:=public.aiu_r130_num(g->'creditsSpent');
    WHEN 'blackbox' THEN need:=10;
      have:=public.aiu_r130_num(w->'damage')+public.aiu_r130_num(w->'health')+public.aiu_r130_num(w->'speed')
        +public.aiu_r130_num(g->'coolBoost')+public.aiu_r130_num(g->'rangeBoost')+public.aiu_r130_num(g->'armor')
        +public.aiu_r130_num(g->'xpBoost')+public.aiu_r130_num(g->'creditsBoost')+public.aiu_r130_num(g->'magnet')
        +public.aiu_r130_num(g->'recovery')+public.aiu_r130_num(g->'coreBoost')+public.aiu_r130_num(g->'enemyBoost')
        +public.aiu_r130_num(g->'eliteBoost')+public.aiu_r130_num(g->'bossDamage')+public.aiu_r130_num(g->'eliteDamage')
        +public.aiu_r130_num(g->'startingXp')+public.aiu_r130_num(g->'labSpeed')+public.aiu_r130_sum(g->'advancedResearch');
    WHEN 'ghost' THEN need:=5; have:=public.aiu_r130_num(g->'cleanMinute');
    WHEN 'judge' THEN need:=6; have:=public.aiu_r130_num(g->'hardClears');
    WHEN 'aegis' THEN need:=300; have:=public.aiu_r130_num(g->'objectsBroken');
    WHEN 'oracle' THEN need:=70; have:=public.aiu_r130_num(g->'maxLevel');
    WHEN 'eclipse' THEN need:=3; have:=public.aiu_r130_num(g->'awakenings');
    WHEN 'reaper' THEN need:=60; have:=public.aiu_r130_num(g->'relics');
    WHEN 'bolt' THEN need:=15; have:=public.aiu_r130_num(w->'clears');
    WHEN 'phantom' THEN need:=10; have:=public.aiu_r130_num(g->'envClean');
    WHEN 'titan' THEN need:=50000; have:=public.aiu_r130_num(g->'kills');
    WHEN 'exorcist' THEN need:=10;
      have:=greatest(0,CASE WHEN jsonb_typeof(g->'owned')='array' THEN jsonb_array_length(g->'owned') ELSE 0 END - 1);
    ELSE RETURN NULL;
  END CASE;
  RETURN jsonb_build_object('have',coalesce(have,0),'need',need);
END $$;

ALTER TABLE public.aiu_agent_recruitment_receipts ADD COLUMN IF NOT EXISTS extra_spent jsonb;

-- 영입 RPC (r127과 같은 순서: 인증 → 잠금 → 중복 요청 → 버전 → 정책 → 소유 → 조건 → 지갑 → 저장 → 영수증)
CREATE OR REPLACE FUNCTION public.aiu_recruit_agent_r130(p_request uuid, p_agent text, p_expected_version bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  u uuid := auth.uid();
  s public.player_saves%ROWTYPE;
  cfg public.aiu_agent_recruitment_policy%ROWTYPE;
  receipt public.aiu_agent_recruitment_receipts%ROWTYPE;
  d jsonb; g jsonb; w jsonb; cost jsonb; mission jsonb;
  k text; bal bigint; amt bigint; v_version bigint;
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_request IS NULL OR p_agent IS NULL OR length(p_agent) NOT BETWEEN 1 AND 40
     OR p_expected_version IS NULL OR p_expected_version < 0 THEN
    RAISE EXCEPTION 'Invalid recruitment request';
  END IF;
  PERFORM public.aiu_require_combat_idle(u);
  IF NOT public.aiu_combat_server_enabled() THEN RAISE EXCEPTION 'Combat server not activated'; END IF;

  SELECT * INTO STRICT s FROM public.player_saves WHERE user_id = u FOR UPDATE;

  SELECT * INTO receipt FROM public.aiu_agent_recruitment_receipts WHERE user_id = u AND request_id = p_request;
  IF FOUND THEN
    IF receipt.agent_id IS DISTINCT FROM p_agent OR receipt.old_save_version IS DISTINCT FROM p_expected_version THEN
      RAISE EXCEPTION 'Recruitment request payload mismatch';
    END IF;
    IF NOT coalesce(s.save_data #> '{progression,owned}' ? receipt.agent_id, false) THEN
      RAISE EXCEPTION 'Recruitment ownership inconsistent';
    END IF;
    RETURN jsonb_build_object('success',true,'duplicate',true,'agent_id',receipt.agent_id,
      'credits_spent',receipt.credits_spent,'cores_spent',receipt.cores_spent,'extra_spent',receipt.extra_spent,
      'policy_version',receipt.policy_version,'save_data',s.save_data,'save_version',s.save_version);
  END IF;

  IF s.save_version IS DISTINCT FROM p_expected_version THEN RAISE EXCEPTION 'Save version conflict'; END IF;

  SELECT * INTO cfg FROM public.aiu_agent_recruitment_policy WHERE agent_id = p_agent FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown agent'; END IF;
  IF NOT cfg.enabled THEN RAISE EXCEPTION 'Agent recruitment unavailable'; END IF;
  PERFORM public.aiu_require_live_content('recruitment');

  cost := public.aiu_recruit_cost_r130(p_agent);
  IF cost IS NULL THEN RAISE EXCEPTION 'Unknown agent'; END IF;

  d := s.save_data; g := d->'progression'; w := d->'profile';
  IF jsonb_typeof(g) IS DISTINCT FROM 'object' OR jsonb_typeof(w) IS DISTINCT FROM 'object'
     OR jsonb_typeof(g->'owned') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Invalid player progression';
  END IF;
  IF g->'owned' ? p_agent THEN RAISE EXCEPTION 'Agent already owned'; END IF;
  IF EXISTS (SELECT 1 FROM public.aiu_agent_recruitment_receipts WHERE user_id = u AND agent_id = p_agent) THEN
    RAISE EXCEPTION 'Existing recruitment receipt';
  END IF;

  mission := public.aiu_recruit_mission_r130(p_agent, d);
  IF mission IS NULL OR (mission->>'have')::bigint < (mission->>'need')::bigint THEN
    RAISE EXCEPTION 'Recruitment condition not met';
  END IF;

  -- 지갑: 크레딧은 profile, 나머지는 progression
  FOR k, amt IN SELECT key, public.aiu_r130_num(value) FROM jsonb_each(cost) LOOP
    IF k = 'credits' THEN bal := public.aiu_growth_safe_integer(w->'credits');
    ELSE bal := public.aiu_growth_safe_integer(coalesce(g->k,'0'::jsonb)); END IF;
    IF bal < amt THEN
      IF k = 'credits' THEN RAISE EXCEPTION 'Insufficient credits';
      ELSIF k = 'cores' THEN RAISE EXCEPTION 'Insufficient cores';
      ELSE RAISE EXCEPTION 'Insufficient materials'; END IF;
    END IF;
    IF k = 'credits' THEN w := jsonb_set(w,'{credits}',to_jsonb(bal-amt));
    ELSE g := jsonb_set(g,ARRAY[k],to_jsonb(bal-amt)); END IF;
  END LOOP;

  g := jsonb_set(g,'{owned}',(g->'owned') || jsonb_build_array(p_agent));
  d := d || jsonb_build_object('profile',w,'progression',g);

  UPDATE public.player_saves SET save_data = d WHERE user_id = u RETURNING save_version, save_data INTO v_version, d;
  IF v_version IS DISTINCT FROM s.save_version + 1 THEN RAISE EXCEPTION 'Recruitment save version update failed'; END IF;

  INSERT INTO public.aiu_agent_recruitment_receipts
    (user_id,request_id,agent_id,credits_spent,cores_spent,policy_version,old_save_version,new_save_version,extra_spent)
  VALUES (u,p_request,p_agent,public.aiu_r130_num(cost->'credits'),public.aiu_r130_num(cost->'cores'),
          cfg.policy_version,s.save_version,v_version,cost - 'credits' - 'cores');

  RETURN jsonb_build_object('success',true,'duplicate',false,'agent_id',p_agent,
    'credits_spent',public.aiu_r130_num(cost->'credits'),'cores_spent',public.aiu_r130_num(cost->'cores'),
    'extra_spent',cost - 'credits' - 'cores','policy_version',cfg.policy_version,'save_data',d,'save_version',v_version);
END $$;

REVOKE ALL ON FUNCTION public.aiu_recruit_agent_r130(uuid,text,bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.aiu_recruit_agent_r130(uuid,text,bigint) TO authenticated;

-- 서버 함수 안에서 크레딧이 줄면 creditsSpent 누적 (클라이언트 직접 저장은 제외: 이중 집계 방지)
CREATE OR REPLACE FUNCTION public.aiu_track_credits_spent_r130()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
DECLARE a bigint; b bigint;
BEGIN
  IF current_user IN ('authenticated','anon') THEN RETURN NEW; END IF;
  b := public.aiu_r130_num(OLD.save_data #> '{profile,credits}');
  a := public.aiu_r130_num(NEW.save_data #> '{profile,credits}');
  IF a < b AND jsonb_typeof(NEW.save_data->'progression')='object' THEN
    NEW.save_data := jsonb_set(NEW.save_data,'{progression,creditsSpent}',
      to_jsonb(public.aiu_r130_num(NEW.save_data #> '{progression,creditsSpent}') + (b-a)));
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS aiu_zz_credits_spent_r130 ON public.player_saves;
CREATE TRIGGER aiu_zz_credits_spent_r130 BEFORE UPDATE ON public.player_saves
  FOR EACH ROW EXECUTE FUNCTION public.aiu_track_credits_spent_r130();

-- 작전 정산(aiu_growth_r127)에 새 누적 기록 추가: 기존 함수 본문을 그대로 두고 두 곳에만 끼워 넣음
DO $do$
DECLARE src text; a text; b text; n int;
BEGIN
  src := pg_get_functiondef('public.aiu_growth_r127(uuid,jsonb,integer)'::regprocedure);
  IF position('r130 recruit stats' in src) > 0 THEN RETURN; END IF;
  a := $a$('awakenings',least(greatest(0,least(3,(p_level-10)/20)),coalesce((p_stats->>'awakenings')::bigint,0))),$a$;
  b := a || $b$
 -- r130 recruit stats
 ('raids',least(greatest(5,seconds/240)::bigint,greatest(0,coalesce((p_stats->>'raids')::bigint,0)))),
 ('supplyGained',least(((kills::bigint*8+bosses::bigint*100)/90+8*greatest(2,seconds/300+1))::bigint,greatest(0,coalesce((p_stats->>'supplyGained')::bigint,0)))),
 ('objectsBroken',least((seconds/10+5)::bigint,greatest(0,coalesce((p_stats->>'objectsBroken')::bigint,0)))),
 ('relics',least(greatest(8,seconds/120)::bigint,greatest(0,coalesce((p_stats->>'relics')::bigint,0)))),
 ('envClean',CASE WHEN win AND coalesce((p_stats->>'envClean')::bigint,0)=1 THEN 1 ELSE 0 END),
 ('fastClears',CASE WHEN win AND r.operation='campaign' AND seconds<=660 THEN 1 ELSE 0 END),
 ('levelUps',greatest(0,least(200,p_level-1))::bigint),
$b$;
  n := (length(src)-length(replace(src,a,'')))/length(a);
  IF n <> 1 THEN RAISE EXCEPTION 'growth patch anchor A count %', n; END IF;
  src := replace(src,a,b);
  a := '    -- 15. APPLY TOTAL VICTORIES';
  n := (length(src)-length(replace(src,a,'')))/length(a);
  IF n <> 1 THEN RAISE EXCEPTION 'growth patch anchor B count %', n; END IF;
  src := replace(src,a,$c$    -- r130: 작전 최고 레벨, 써 본 진화 갈래(br_스킬_갈래 키, 한 판 최대 12개)
    g := jsonb_set(g,'{maxLevel}',to_jsonb(greatest(public.aiu_r130_num(g->'maxLevel'),least(200,p_level)::bigint)));
    g := jsonb_set(g,'{branchesUsed}',(
      SELECT coalesce(jsonb_agg(DISTINCT x ORDER BY x),'[]'::jsonb) FROM (
        SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof(g->'branchesUsed')='array' THEN g->'branchesUsed' ELSE '[]'::jsonb END) AS x
        UNION
        SELECT * FROM (SELECT regexp_replace(substr(key,4),'_([0-2])$',':\1') AS x FROM jsonb_each(p_stats)
                       WHERE key ~ '^br_[a-z_]+_[0-2]$' AND value::text='1' ORDER BY key LIMIT 12) q
      ) t));

$c$ || a);
  EXECUTE src;
END $do$;
