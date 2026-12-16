-- 2026-12-16 모듈 수치 정수화 (사용자 OK)
-- 부옵션: 정수 범위, Ω는 최소/최대 +1. 다 찬 뒤 오름: 그 부옵션 자기 종류로 1 ~ ceil(최대/2). 주옵션: 정수 %로 반올림
create or replace function public.aiu_module_v2_sub_roll(p_exclude text[],p_grade int) returns jsonb language plpgsql volatile set search_path to '' as $$
declare pool text[]:=array['fire','crit','critpower','pierce','health','cool','range','speed','xp','boss','elite'];
 lows int[]:=array[1,1,2,1,1,1,1,1,1,2,2]; highs int[]:=array[3,2,5,3,3,2,3,2,3,4,4]; cand int[]; pick int; lo int; hi int;
begin
 cand:=array(select g from generate_subscripts(pool,1) g where not (pool[g]=any(coalesce(p_exclude,'{}'))));
 if cardinality(cand)=0 then return null; end if;
 pick:=cand[1+floor(random()*cardinality(cand))::int];
 lo:=lows[pick]+case when p_grade=4 then 1 else 0 end; hi:=highs[pick]+case when p_grade=4 then 1 else 0 end;
 return jsonb_build_array(pool[pick],round((lo+floor(random()*(hi-lo+1)))::numeric/100,2));
end $$;

create or replace function public.aiu_module_v2_sub_up(p_key text) returns numeric language plpgsql volatile set search_path to '' as $$
declare pool text[]:=array['fire','crit','critpower','pierce','health','cool','range','speed','xp','boss','elite'];
 highs int[]:=array[3,2,5,3,3,2,3,2,3,4,4]; i int; mx int;
begin
 i:=array_position(pool,p_key); mx:=ceil(coalesce(highs[i],2)/2.0)::int;
 return round((1+floor(random()*mx))::numeric/100,2);
end $$;
revoke all on function public.aiu_module_v2_sub_up(text) from public,anon,authenticated;

create or replace function public.aiu_module_v2_value(p_id text,p_grade int,p_plus int,p_stars int) returns numeric language sql immutable set search_path to '' as $$
select round(((public.aiu_module_v2_def()->p_id->>1)::numeric*(array[0.4,0.55,0.7,0.85,1.0])[p_grade+1]*(0.3+0.7*p_plus/15.0)*(1+0.05*p_stars))::numeric,2) $$;

create or replace function public.aiu_module_v2_enhance(p_item bigint,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; it public.aiu_module_items%rowtype; cost bigint; rate int; ok boolean; s jsonb; ex text[]; k int; v_subs jsonb; sub_ev text:=null;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 select * into it from public.aiu_module_items where id=p_item and user_id=uid for update; if not found then raise exception 'Module not owned'; end if;
 if it.plus>=15 then raise exception 'Module max level'; end if;
 cost:=public.aiu_module_v2_enhance_cost(it.grade,it.plus);
 if a.parts<cost then raise exception 'Insufficient parts'; end if;
 rate:=public.aiu_module_v2_enhance_rate(it.grade,it.plus+1,it.module_id,0);
 ok:=random()*100<rate;
 if ok then
  v_subs:=it.subs;
  if (it.plus+1)%3=0 then
   if jsonb_array_length(v_subs)<4 then ex:=array[it.module_id]||array(select x->>0 from jsonb_array_elements(v_subs) x);
    s:=public.aiu_module_v2_sub_roll(ex,it.grade); if s is not null then v_subs:=v_subs||jsonb_build_array(s); sub_ev:='add:'||(s->>0); end if;
   else k:=floor(random()*jsonb_array_length(v_subs))::int;
    v_subs:=jsonb_set(v_subs,array[k::text,'1'],to_jsonb(round((v_subs->k->>1)::numeric+public.aiu_module_v2_sub_up(v_subs->k->>0),2))); sub_ev:='up:'||(v_subs->k->>0); end if;
  end if;
  update public.aiu_module_items set plus=plus+1,fail_bonus=0,subs=v_subs where id=it.id returning * into it;
 end if;
 perform public.aiu_module_v2_bump(-cost);
 return jsonb_build_object('success',true,'ok',ok,'rate',rate,'cost',cost,'sub',sub_ev,'item_id',it.id,'plus',it.plus,'status',public.aiu_module_v2_status());
end $$;

-- 이미 있는 모듈 부옵션을 정수 %로 반올림(최소 1%)
update public.aiu_module_items i set subs=coalesce((select jsonb_agg(jsonb_build_array(x->>0,greatest(0.01,round((x->>1)::numeric,2))) order by o) from jsonb_array_elements(i.subs) with ordinality t(x,o)),'[]'::jsonb)
 where jsonb_array_length(i.subs)>0;

-- 상한도 정수 %
create or replace function public.aiu_module_v2_cap(p_id text) returns numeric language sql immutable set search_path to '' as $$
select case p_id when 'fire' then 0.40 when 'crit' then 0.20 when 'critpower' then 0.65 when 'pierce' then 0.40 when 'boss' then 0.50
 else round(coalesce((public.aiu_module_v2_def()->p_id->>1)::numeric,0)*1.25*2,2) end $$;
