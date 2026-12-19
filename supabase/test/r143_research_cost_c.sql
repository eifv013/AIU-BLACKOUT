-- r143 (TEST): 연구 비용 C안(레벨 제곱으로 늘어남). 사용자 선택 2026-12-19.
-- 일반 연구 크레딧: round(기본*10*(1+0.35*lv^2), 10의 자리) / 에테르 연구: ceil(기본*(1+0.35*lv^2))
-- 고급 연구 크레딧: round(기본*(1+0.1*lv^2), 10의 자리) / 에테르: 기본 + lv^2/40
-- 시설 개발 크레딧: round(기본*(1+0.2*r^2), 10의 자리) / 잔류핵: 기본 + r
create or replace function public.aiu_research_cost_c(p_base numeric, p_lv integer, p_currency text)
returns bigint language sql immutable set search_path to '' as $$
  select case when p_currency='CR' then (round(p_base*10*(1+0.35*p_lv*p_lv)/10)*10)::bigint
              else ceil(p_base*(1+0.35*p_lv*p_lv))::bigint end
$$;
create or replace function public.aiu_adv_research_credits_c(p_base numeric, p_lv integer)
returns bigint language sql immutable set search_path to '' as $$ select (round(p_base*(1+0.1*p_lv*p_lv)/10)*10)::bigint $$;
create or replace function public.aiu_facility_cost_c(p_base numeric, p_rank integer)
returns bigint language sql immutable set search_path to '' as $$ select (round(p_base*(1+0.2*p_rank*p_rank)/10)*10)::bigint $$;
do $$ declare f text; d text; begin
  foreach f in array array['public.aiu_research_live_preview_action','public.aiu_research_pilot_action'] loop
    d:=pg_get_functiondef(f::regproc);
    if position('c.base_cost+lv*c.step_cost' in d)>0 then
      d:=replace(d,'c.base_cost+lv*c.step_cost','public.aiu_research_cost_c(c.base_cost,lv,c.currency)'); execute d; end if;
  end loop;
  d:=pg_get_functiondef('public.aiu_advanced_research_cost'::regproc);
  d:=regexp_replace(d,'cfg\.base_credits\s+\+\s+p_current_level\s+\*\s+cfg\.step_credits','public.aiu_adv_research_credits_c(cfg.base_credits,p_current_level)');
  d:=regexp_replace(d,'cfg\.base_cores\s+\+\s+p_current_level\s*/\s*5','cfg.base_cores + (p_current_level*p_current_level)/40');
  execute d;
  d:=pg_get_functiondef('public.aiu_development_action'::regproc);
  d:=replace(d,'cost:=cfg.base+rank*cfg.step;mat:=cfg.mat+(rank/2)*2;','cost:=public.aiu_facility_cost_c(cfg.base,rank);mat:=cfg.mat+rank;');
  execute d;
end $$;
