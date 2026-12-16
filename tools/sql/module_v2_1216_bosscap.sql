-- 2026-12-16 근원체 피해 상한 30% -> 50% (사용자 지정)
create or replace function public.aiu_module_v2_cap(p_id text) returns numeric language sql immutable set search_path to '' as $$
select case p_id when 'fire' then 0.40 when 'crit' then 0.20 when 'critpower' then 0.65 when 'pierce' then 0.40 when 'boss' then 0.50
 else round(coalesce((public.aiu_module_v2_def()->p_id->>1)::numeric,0)*1.25*2,4) end $$;
