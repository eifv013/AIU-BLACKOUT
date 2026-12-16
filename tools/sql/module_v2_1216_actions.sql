create or replace function public.aiu_module_v2_begin(p_revision bigint) returns public.aiu_tactical_module_accounts language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,401));
 perform public.aiu_require_combat_idle(uid);
 if not public.aiu_combat_server_enabled() or not public.aiu_my_save_requires_server() then raise exception 'Module unavailable'; end if;
 a:=public.aiu_module_v2_ensure();
 if p_revision is distinct from a.revision then raise exception 'Module revision conflict'; end if;
 return a;
end $$;

create or replace function public.aiu_module_v2_bump(p_parts bigint) returns void language sql volatile security definer set search_path to '' as $$
update public.aiu_tactical_module_accounts set parts=parts+p_parts,revision=revision+1 where user_id=auth.uid() $$;

-- 장착/해제 (p_item null 이면 그 칸 해제)
create or replace function public.aiu_module_v2_equip(p_item bigint,p_slot int,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 if p_slot is null or p_slot<1 or p_slot>a.slot_count then raise exception 'Invalid module slot'; end if;
 if p_item is not null and not exists(select 1 from public.aiu_module_items where id=p_item and user_id=uid) then raise exception 'Module not owned'; end if;
 update public.aiu_module_items set equipped_slot=null where user_id=uid and (equipped_slot=p_slot or id=p_item);
 if p_item is not null then update public.aiu_module_items set equipped_slot=p_slot where id=p_item and user_id=uid; end if;
 perform public.aiu_module_v2_bump(0);
 return jsonb_build_object('success',true,'status',public.aiu_module_v2_status());
end $$;

create or replace function public.aiu_module_v2_lock(p_item bigint,p_locked boolean,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin a:=public.aiu_module_v2_begin(p_revision);
 update public.aiu_module_items set locked=coalesce(p_locked,false) where id=p_item and user_id=uid; if not found then raise exception 'Module not owned'; end if;
 perform public.aiu_module_v2_bump(0); return jsonb_build_object('success',true,'status',public.aiu_module_v2_status()); end $$;

create or replace function public.aiu_module_v2_settings(p_auto boolean,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare a public.aiu_tactical_module_accounts%rowtype;
begin a:=public.aiu_module_v2_begin(p_revision);
 update public.aiu_tactical_module_accounts set auto_dismantle=coalesce(p_auto,false) where user_id=auth.uid();
 perform public.aiu_module_v2_bump(0); return jsonb_build_object('success',true,'status',public.aiu_module_v2_status()); end $$;

-- 분해 부품: 등급 기본 + 강화에 쓴 부품 절반
create or replace function public.aiu_module_v2_salvage(p_grade int,p_plus int) returns bigint language sql immutable set search_path to '' as $$
select ((array[5,12,30,80,200])[p_grade+1] + floor((array[1,2,3,4,6])[p_grade+1]*p_plus*(p_plus+1)/2*0.5))::bigint $$;

-- 보급(뽑기): 프리즘 1회 30, 10회 270. Ω는 50회 안에 확정
create or replace function public.aiu_module_v2_gacha(p_count int,p_expected_version bigint,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; s public.player_saves%rowtype; f public.player_saves%rowtype;
 price int; bal bigint; w jsonb; i int; g int; m text; v_pity int; nid bigint; got jsonb:='[]'::jsonb; gained bigint:=0; cnt int;
begin
 if p_count not in (1,10) then raise exception 'Invalid gacha count'; end if;
 price:=case when p_count=1 then 30 else 270 end;
 select * into strict s from public.player_saves where user_id=uid for update;
 a:=public.aiu_module_v2_begin(p_revision);
 if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
 select count(*) into cnt from public.aiu_module_items where user_id=uid;
 if cnt+p_count>300 then raise exception 'Module bag full'; end if;
 bal:=public.aiu_growth_safe_integer(s.save_data#>'{progression,prisms}');
 if bal<price then raise exception 'Insufficient prisms'; end if;
 w:=public.aiu_wallet_snapshot(s.save_data);
 update public.player_saves set save_data=jsonb_set(s.save_data,'{progression,prisms}',to_jsonb(bal-price),false) where user_id=uid returning * into f;
 if f.save_version is distinct from s.save_version+1 or public.aiu_wallet_snapshot(f.save_data) is distinct from jsonb_set(w,'{prisms}',to_jsonb(bal-price),false) then raise exception 'Module wallet mismatch'; end if;
 v_pity:=a.pity;
 for i in 1..p_count loop
  v_pity:=v_pity+1;
  g:=case when v_pity>=50 then 4 else public.aiu_module_v2_roll_grade(array[50,30,15,4.5,0.5]) end;
  if g=4 then v_pity:=0; end if;
  m:=public.aiu_module_v2_roll_module();
  if a.auto_dismantle and g=0 then gained:=gained+public.aiu_module_v2_salvage(0,0); got:=got||jsonb_build_array(jsonb_build_object('m',m,'g',g,'auto',true));
  else nid:=public.aiu_module_v2_new_item(uid,m,g,'gacha'); got:=got||jsonb_build_array(jsonb_build_object('id',nid,'m',m,'g',g)); end if;
 end loop;
 update public.aiu_tactical_module_accounts set pity=v_pity,pulls=pulls+p_count where user_id=uid;
 perform public.aiu_module_v2_bump(gained);
 return jsonb_build_object('success',true,'results',got,'parts_gained',gained,'spent',price,'status',public.aiu_module_v2_status(),'save_data',f.save_data,'save_version',f.save_version);
end $$;

-- 강화: 부품 소모, 실패 시 다음 확률 +5%, +3/6/9/12/15 에서 부옵션 추가 또는 오름
create or replace function public.aiu_module_v2_enhance_rate(p_grade int,p_plus int,p_module text,p_fb int) returns int language sql immutable set search_path to '' as $$
select least(100,case when (array[100,100,100,90,85,80,70,65,60,50,45,40,30,25,20])[p_plus]>=100 then 100 else
 (array[100,100,100,90,85,80,70,65,60,50,45,40,30,25,20])[p_plus]-(array[0,0,2,4,6])[p_grade+1]-case when public.aiu_module_v2_def()->p_module->>0='spc' then 3 else 0 end+p_fb end) $$;
create or replace function public.aiu_module_v2_enhance_cost(p_grade int,p_plus int) returns bigint language sql immutable set search_path to '' as $$
select ((p_plus+1)*(array[1,2,3,4,6])[p_grade+1])::bigint $$;

create or replace function public.aiu_module_v2_enhance(p_item bigint,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; it public.aiu_module_items%rowtype; cost bigint; rate int; ok boolean; s jsonb; ex text[]; k int; v_subs jsonb; sub_ev text:=null;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 select * into it from public.aiu_module_items where id=p_item and user_id=uid for update; if not found then raise exception 'Module not owned'; end if;
 if it.plus>=15 then raise exception 'Module max level'; end if;
 cost:=public.aiu_module_v2_enhance_cost(it.grade,it.plus);
 if a.parts<cost then raise exception 'Insufficient parts'; end if;
 rate:=public.aiu_module_v2_enhance_rate(it.grade,it.plus+1,it.module_id,it.fail_bonus);
 ok:=random()*100<rate;
 if ok then
  v_subs:=it.subs;
  if (it.plus+1)%3=0 then
   if jsonb_array_length(v_subs)<4 then ex:=array[it.module_id]||array(select x->>0 from jsonb_array_elements(v_subs) x);
    s:=public.aiu_module_v2_sub_roll(ex,it.grade); if s is not null then v_subs:=v_subs||jsonb_build_array(s); sub_ev:='add:'||(s->>0); end if;
   else k:=floor(random()*jsonb_array_length(v_subs))::int; s:=public.aiu_module_v2_sub_roll(array(select x from unnest(array['fire','crit','critpower','pierce','health','cool','range','speed','xp','boss','elite']) x where x<>(v_subs->k->>0)),it.grade);
    v_subs:=jsonb_set(v_subs,array[k::text,'1'],to_jsonb(round((v_subs->k->>1)::numeric+(s->>1)::numeric,4))); sub_ev:='up:'||(v_subs->k->>0); end if;
  end if;
  update public.aiu_module_items set plus=plus+1,fail_bonus=0,subs=v_subs where id=it.id returning * into it;
 else update public.aiu_module_items set fail_bonus=least(100,fail_bonus+5) where id=it.id returning * into it; end if;
 perform public.aiu_module_v2_bump(-cost);
 return jsonb_build_object('success',true,'ok',ok,'rate',rate,'cost',cost,'sub',sub_ev,'item_id',it.id,'plus',it.plus,'status',public.aiu_module_v2_status());
end $$;

-- 합성: 같은 등급 3개 → 한 등급 위 1개(확률). 실패하면 재료 중 1개(강화가 가장 높은 것)가 남고 부품 일부 돌려받음
create or replace function public.aiu_module_v2_fuse_rate(p_grade int,p_same boolean,p_module text) returns int language sql immutable set search_path to '' as $$
select (array[80,60,35,12])[p_grade+1]+case when p_same then 10 else 0 end-case when public.aiu_module_v2_def()->p_module->>0='spc' then 5 else 0 end $$;

create or replace function public.aiu_module_v2_fuse(p_items bigint[],p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; g int; n int; same boolean; m text; rate int; ok boolean; cost bigint; nid bigint; keep bigint; refund bigint:=0;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 if cardinality(p_items) is distinct from 3 or (select count(distinct x) from unnest(p_items) x)<>3 then raise exception 'Need 3 modules'; end if;
 select count(*),min(grade),count(distinct module_id)=1 into n,g,same from public.aiu_module_items where user_id=uid and id=any(p_items) and equipped_slot is null and not locked;
 if n<>3 or (select count(distinct grade) from public.aiu_module_items where id=any(p_items))<>1 then raise exception 'Invalid fusion materials'; end if;
 if g>=4 then raise exception 'Max grade'; end if;
 cost:=(array[10,25,60,150])[g+1]; if a.parts<cost then raise exception 'Insufficient parts'; end if;
 select module_id into m from public.aiu_module_items where id=any(p_items) order by random() limit 1;
 rate:=public.aiu_module_v2_fuse_rate(g,same,m); ok:=random()*100<rate;
 if ok then delete from public.aiu_module_items where id=any(p_items); nid:=public.aiu_module_v2_new_item(uid,m,g+1,'fusion');
 else select id into keep from public.aiu_module_items where id=any(p_items) order by plus desc,id limit 1; delete from public.aiu_module_items where id=any(p_items) and id<>keep; nid:=keep; refund:=(array[5,12,30,80])[g+1]; end if;
 perform public.aiu_module_v2_bump(refund-cost);
 return jsonb_build_object('success',true,'ok',ok,'rate',rate,'cost',cost,'refund',refund,'item_id',nid,'module',m,'grade',case when ok then g+1 else g end,'status',public.aiu_module_v2_status());
end $$;

create or replace function public.aiu_module_v2_dismantle(p_items bigint[],p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; n int; gained bigint;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 if cardinality(p_items) is null or cardinality(p_items)<1 or cardinality(p_items)>300 then raise exception 'Invalid dismantle list'; end if;
 select count(*),coalesce(sum(public.aiu_module_v2_salvage(grade,plus)),0) into n,gained from public.aiu_module_items where user_id=uid and id=any(p_items) and equipped_slot is null and not locked;
 if n<>(select count(distinct x) from unnest(p_items) x) then raise exception 'Invalid dismantle materials'; end if;
 delete from public.aiu_module_items where user_id=uid and id=any(p_items);
 perform public.aiu_module_v2_bump(gained);
 return jsonb_build_object('success',true,'count',n,'parts_gained',gained,'status',public.aiu_module_v2_status());
end $$;

-- 초월: Ω 같은 모듈을 겹쳐 ★ (최대 5)
create or replace function public.aiu_module_v2_transcend(p_item bigint,p_material bigint,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; t public.aiu_module_items%rowtype; m public.aiu_module_items%rowtype;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 select * into t from public.aiu_module_items where id=p_item and user_id=uid for update; select * into m from public.aiu_module_items where id=p_material and user_id=uid for update;
 if t.id is null or m.id is null or t.id=m.id or t.grade<>4 or m.grade<>4 or t.module_id<>m.module_id or t.stars>=5 or m.equipped_slot is not null or m.locked then raise exception 'Invalid transcend'; end if;
 delete from public.aiu_module_items where id=m.id; update public.aiu_module_items set stars=stars+1 where id=t.id;
 perform public.aiu_module_v2_bump(0);
 return jsonb_build_object('success',true,'item_id',t.id,'stars',t.stars+1,'status',public.aiu_module_v2_status());
end $$;

-- 전투 드롭: 보스 처치마다 1개(최대 3), 정예 대신 처치 수 500마다 4% 굴림(최대 2), 승리 시 마지막 1개는 희귀 이상
create or replace function public.aiu_module_v2_claim_drops(p_run uuid) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); r public.aiu_run_audit%rowtype; c public.aiu_module_drop_claims%rowtype; a public.aiu_tactical_module_accounts%rowtype;
 kills int; bosses int; win boolean; probs numeric[]; n int:=0; k int; g int; m text; nid bigint; got jsonb:='[]'::jsonb; gained bigint:=0; cnt int; i int;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,401));
 select * into c from public.aiu_module_drop_claims where run_id=p_run;
 if found then if c.user_id<>uid then raise exception 'Claim mismatch'; end if; return jsonb_build_object('success',true,'duplicate',true,'results',c.items,'status',public.aiu_module_v2_status()); end if;
 select * into r from public.aiu_run_audit where run_id=p_run and user_id=uid;
 if not found or r.status is distinct from 'reported' or r.finished_at is null or cardinality(r.flags)<>0 or r.finished_at<'2026-12-16 07:00+00' then raise exception 'Run not eligible'; end if;
 a:=public.aiu_module_v2_ensure();
 kills:=coalesce((r.report->>'kills')::int,0); bosses:=least(3,coalesce((r.report->>'bosses')::int,0)); win:=coalesce((r.report->>'win')::boolean,false);
 probs:=case r.difficulty when 2 then array[25,35,27,11,2] when 1 then array[45,35,16,4,0] else array[70,25,5,0,0] end;
 if r.sector between 10 and 19 then probs[1]:=probs[1]-2; probs[4]:=probs[4]+2; end if;
 n:=bosses;
 for k in 1..least(2,kills/500) loop if random()<0.04 then n:=n+1; end if; end loop;
 select count(*) into cnt from public.aiu_module_items where user_id=uid;
 for i in 1..n loop
  g:=public.aiu_module_v2_roll_grade(probs); if win and i=n and bosses>0 and g<2 then g:=2; end if;
  m:=public.aiu_module_v2_roll_module();
  if (a.auto_dismantle and g=0) or cnt>=300 then gained:=gained+public.aiu_module_v2_salvage(g,0); got:=got||jsonb_build_array(jsonb_build_object('m',m,'g',g,'auto',true));
  else nid:=public.aiu_module_v2_new_item(uid,m,g,'drop'); cnt:=cnt+1; got:=got||jsonb_build_array(jsonb_build_object('id',nid,'m',m,'g',g)); end if;
 end loop;
 insert into public.aiu_module_drop_claims(run_id,user_id,items) values(p_run,uid,got);
 update public.aiu_tactical_module_accounts set parts=parts+gained,revision=revision+1 where user_id=uid;
 return jsonb_build_object('success',true,'duplicate',false,'results',got,'parts_gained',gained,'status',public.aiu_module_v2_status());
end $$;

-- 전투 보상 보정: v2 스냅샷이면 수치를 그대로 씀
create or replace function public.aiu_module_reward_r45(p_base bigint, p_levels jsonb, p_id text, p_roll numeric) returns bigint language plpgsql immutable set search_path to '' as $$
declare lv integer; rate numeric; bonus numeric;
begin
 if p_base is null or p_base<0 or p_id is null or p_id not in ('credit','core','mastery') or p_roll is null or p_roll<0 or p_roll>=1 then raise exception 'Invalid module reward input'; end if;
 if coalesce(p_levels,'{}'::jsonb) ? '_v2' then
  rate:=least(case when p_id='core' then 0.5 else 0.6 end,greatest(0,coalesce((p_levels->'e'->>p_id)::numeric,0)));
 else
  if not (coalesce(p_levels,'{}'::jsonb) ? p_id) then return p_base; end if;
  if jsonb_typeof(p_levels->p_id) is distinct from 'number' or (p_levels->>p_id) !~ '^(10|[1-9])$' then raise exception 'Invalid module reward level'; end if;
  lv:=(p_levels->>p_id)::integer;
  rate:=case when p_id='core' then round((2::numeric+6::numeric*(lv-1)/9)*10)/1000 else (lv+2)::numeric/100 end;
 end if;
 bonus:=p_base*rate;
 return p_base+floor(bonus)::bigint+case when p_roll<bonus-floor(bonus) then 1 else 0 end;
end $$;

do $$ declare f text; begin
 foreach f in array array['aiu_module_v2_def()','aiu_module_v2_value(text,int,int,int)','aiu_module_v2_sub_roll(text[],int)','aiu_module_v2_new_item(uuid,text,int,text)','aiu_module_v2_roll_module()','aiu_module_v2_roll_grade(numeric[])','aiu_module_v2_effects(uuid)','aiu_module_v2_ensure()','aiu_module_v2_begin(bigint)','aiu_module_v2_bump(bigint)','aiu_module_v2_salvage(int,int)','aiu_module_v2_enhance_rate(int,int,text,int)','aiu_module_v2_enhance_cost(int,int)','aiu_module_v2_fuse_rate(int,boolean,text)'] loop
  execute format('revoke all on function public.%s from public, anon, authenticated',f); end loop;
 foreach f in array array['aiu_module_v2_status()','aiu_module_v2_equip(bigint,int,bigint)','aiu_module_v2_lock(bigint,boolean,bigint)','aiu_module_v2_settings(boolean,bigint)','aiu_module_v2_gacha(int,bigint,bigint)','aiu_module_v2_enhance(bigint,bigint)','aiu_module_v2_fuse(bigint[],bigint)','aiu_module_v2_dismantle(bigint[],bigint)','aiu_module_v2_transcend(bigint,bigint,bigint)','aiu_module_v2_claim_drops(uuid)'] loop
  execute format('revoke all on function public.%s from public, anon',f); execute format('grant execute on function public.%s to authenticated',f); end loop;
end $$;

-- 출격 스냅샷을 v2 효과로 (적용한 그대로)
do $$ declare d text; o1 text:='coalesce((select jsonb_object_agg(module_id,level) from public.aiu_tactical_module_inventory where user_id=u and equipped_slot is not null),''{}''::jsonb)'; o2 text:='PERFORM public.aiu_tactical_module_status()';
begin
 d:=pg_get_functiondef('public.aiu_run_begin_with_supplies'::regproc);
 if position(o1 in d)=0 or position(o2 in d)=0 then raise exception 'run_begin pattern not found'; end if;
 d:=replace(d,o1,'public.aiu_module_v2_effects(u)');
 d:=replace(d,o2,'PERFORM public.aiu_module_v2_ensure()');
 execute d;
end $$;

-- 전투 드롭 모듈 종류 = 섹터별 3종(클라 window.AIU_SECTOR_MODULES 와 같은 표) — 마이그레이션 module_v2_sector_pool 로 적용
-- (aiu_module_v2_sector_pool(sector) 추가, claim_drops 의 roll_module() 을 sector_pool 3종 중 하나로 바꿈)
