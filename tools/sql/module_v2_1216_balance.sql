-- 전술 모듈 v2 밸런스 (2026-12-16 사용자 OK): 보급 확률/천장 100/마일리지 200/10회 희귀 확정, 드롭, 합성, 강화(룬식 표, 실패 보정 없음),
-- Ω 부옵션 1.2배, 다 찬 뒤 오름 절반, 효과 합계 상한, 같은 모듈 1개만 장착, 초월 시 부옵션 1개 가져오기
alter table public.aiu_tactical_module_accounts add column if not exists pity100 integer not null default 0 check (pity100 between 0 and 100);
alter table public.aiu_tactical_module_accounts add column if not exists mileage integer not null default 0 check (mileage>=0);

create or replace function public.aiu_module_v2_sub_roll(p_exclude text[],p_grade int) returns jsonb language plpgsql volatile set search_path to '' as $$
declare pool text[]:=array['fire','crit','critpower','pierce','health','cool','range','speed','xp','boss','elite'];
 lows numeric[]:=array[1,1,2,1,1,1,1,1,1,2,2]; highs numeric[]:=array[3,2,5,3,3,2,3,2,3,4,4]; cand int[]; pick int; v numeric;
begin
 cand:=array(select g from generate_subscripts(pool,1) g where not (pool[g]=any(coalesce(p_exclude,'{}'))));
 if cardinality(cand)=0 then return null; end if;
 pick:=cand[1+floor(random()*cardinality(cand))::int];
 v:=round((lows[pick]+random()*(highs[pick]-lows[pick]))::numeric,1)*(case when p_grade=4 then 1.2 else 1 end);
 return jsonb_build_array(pool[pick],round(v/100,4));
end $$;

-- 효과 합계 상한: 사용자 지정 5종, 나머지는 Ω +15 ★5 주 효과의 2배
create or replace function public.aiu_module_v2_cap(p_id text) returns numeric language sql immutable set search_path to '' as $$
select case p_id when 'fire' then 0.40 when 'crit' then 0.20 when 'critpower' then 0.65 when 'pierce' then 0.40 when 'boss' then 0.30
 else round(coalesce((public.aiu_module_v2_def()->p_id->>1)::numeric,0)*1.25*2,4) end $$;

create or replace function public.aiu_module_v2_effects(p_uid uuid) returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare e jsonb:='{}'::jsonb; it record; s jsonb; c text; n int; d jsonb:=public.aiu_module_v2_def();
 sets jsonb:='{"atk":[["fire",0.06],["critpower",0.15]],"sur":[["health",0.08],["armor",0.06]],"tec":[["cool",0.04],["range",0.12]],"mob":[["speed",0.06],["magnet",0.30]],"grw":[["xp",0.08],["credit",0.15]],"spc":[["elite",0.08],["boss",0.15]]}'::jsonb;
begin
 for it in select distinct on (i.module_id) i.* from public.aiu_module_items i join public.aiu_tactical_module_accounts a on a.user_id=i.user_id where i.user_id=p_uid and i.equipped_slot is not null and i.equipped_slot<=a.slot_count order by i.module_id,i.equipped_slot loop
  e:=jsonb_set(e,array[it.module_id],to_jsonb(coalesce((e->>it.module_id)::numeric,0)+public.aiu_module_v2_value(it.module_id,it.grade,it.plus,it.stars)));
  for s in select * from jsonb_array_elements(it.subs) loop e:=jsonb_set(e,array[s->>0],to_jsonb(coalesce((e->>(s->>0))::numeric,0)+(s->>1)::numeric)); end loop;
 end loop;
 for c,n in select d->x.module_id->>0, count(*) from (select distinct i.module_id from public.aiu_module_items i join public.aiu_tactical_module_accounts a on a.user_id=i.user_id where i.user_id=p_uid and i.equipped_slot is not null and i.equipped_slot<=a.slot_count) x group by 1 loop
  if n>=2 then e:=jsonb_set(e,array[sets->c->0->>0],to_jsonb(coalesce((e->>(sets->c->0->>0))::numeric,0)+(sets->c->0->>1)::numeric)); end if;
  if n>=4 then e:=jsonb_set(e,array[sets->c->1->>0],to_jsonb(coalesce((e->>(sets->c->1->>0))::numeric,0)+(sets->c->1->>1)::numeric)); end if;
 end loop;
 select coalesce(jsonb_object_agg(k,round(least(public.aiu_module_v2_cap(k),(v#>>'{}')::numeric),4)),'{}'::jsonb) into e from jsonb_each(e) x(k,v);
 return jsonb_build_object('_v2',1,'e',e);
end $$;

create or replace function public.aiu_module_v2_status() returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
 a:=public.aiu_module_v2_ensure();
 return jsonb_build_object('v2',true,'slots',a.slot_count,'revision',a.revision,'parts',a.parts,'pity',a.pity100,'mileage',a.mileage,'auto_dismantle',a.auto_dismantle,
  'items',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'m',i.module_id,'g',i.grade,'p',i.plus,'s',i.stars,'subs',i.subs,'fb',i.fail_bonus,'slot',i.equipped_slot,'lk',i.locked) order by i.grade desc,i.plus desc,i.id) from public.aiu_module_items i where i.user_id=uid),'[]'::jsonb),
  'effects',public.aiu_module_v2_effects(uid));
end $$;

-- 장착: 같은 모듈은 1개만
create or replace function public.aiu_module_v2_equip(p_item bigint,p_slot int,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; m text;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 if p_slot is null or p_slot<1 or p_slot>a.slot_count then raise exception 'Invalid module slot'; end if;
 if p_item is not null then select module_id into m from public.aiu_module_items where id=p_item and user_id=uid; if m is null then raise exception 'Module not owned'; end if;
  if exists(select 1 from public.aiu_module_items where user_id=uid and module_id=m and id<>p_item and equipped_slot is not null and equipped_slot<>p_slot) then raise exception 'Same module equipped'; end if; end if;
 update public.aiu_module_items set equipped_slot=null where user_id=uid and (equipped_slot=p_slot or id=p_item);
 if p_item is not null then update public.aiu_module_items set equipped_slot=p_slot where id=p_item and user_id=uid; end if;
 perform public.aiu_module_v2_bump(0);
 return jsonb_build_object('success',true,'status',public.aiu_module_v2_status());
end $$;

-- 보급: 55/30/11.5/3/0.5, Ω 100회 확정, 10회는 희귀 이상 1개 확정, 마일리지 +1
create or replace function public.aiu_module_v2_gacha(p_count int,p_expected_version bigint,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; s public.player_saves%rowtype; f public.player_saves%rowtype;
 price int; bal bigint; w jsonb; i int; g int; m text; v_pity int; nid bigint; got jsonb:='[]'::jsonb; gained bigint:=0; cnt int; grades int[]:='{}'; mods text[]:='{}'; best int:=0;
begin
 if p_count not in (1,10) then raise exception 'Invalid gacha count'; end if;
 price:=case when p_count=1 then 30 else 270 end;
 select * into strict s from public.player_saves where user_id=uid for update;
 a:=public.aiu_module_v2_begin(p_revision);
 if s.save_version is distinct from p_expected_version then raise exception 'Save version conflict'; end if;
 select count(*) into cnt from public.aiu_module_items where user_id=uid;
 if cnt+p_count>500 then raise exception 'Module bag full'; end if;
 bal:=public.aiu_growth_safe_integer(s.save_data#>'{progression,prisms}');
 if bal<price then raise exception 'Insufficient prisms'; end if;
 w:=public.aiu_wallet_snapshot(s.save_data);
 update public.player_saves set save_data=jsonb_set(s.save_data,'{progression,prisms}',to_jsonb(bal-price),false) where user_id=uid returning * into f;
 if f.save_version is distinct from s.save_version+1 or public.aiu_wallet_snapshot(f.save_data) is distinct from jsonb_set(w,'{prisms}',to_jsonb(bal-price),false) then raise exception 'Module wallet mismatch'; end if;
 v_pity:=a.pity100;
 for i in 1..p_count loop
  v_pity:=v_pity+1;
  g:=case when v_pity>=100 then 4 else public.aiu_module_v2_roll_grade(array[55,30,11.5,3,0.5]) end;
  if g=4 then v_pity:=0; end if;
  grades:=grades||g; mods:=mods||public.aiu_module_v2_roll_module(); best:=greatest(best,g);
 end loop;
 if p_count=10 and best<2 then grades[10]:=2; end if;
 for i in 1..p_count loop
  g:=grades[i]; m:=mods[i];
  if a.auto_dismantle and g=0 then gained:=gained+public.aiu_module_v2_salvage(0,0); got:=got||jsonb_build_array(jsonb_build_object('m',m,'g',g,'auto',true));
  else nid:=public.aiu_module_v2_new_item(uid,m,g,'gacha'); got:=got||jsonb_build_array(jsonb_build_object('id',nid,'m',m,'g',g)); end if;
 end loop;
 update public.aiu_tactical_module_accounts set pity100=v_pity,pulls=pulls+p_count,mileage=mileage+p_count where user_id=uid;
 perform public.aiu_module_v2_bump(gained);
 return jsonb_build_object('success',true,'results',got,'parts_gained',gained,'spent',price,'status',public.aiu_module_v2_status(),'save_data',f.save_data,'save_version',f.save_version);
end $$;

-- 마일리지 200: Ω 모듈 골라 받기
create or replace function public.aiu_module_v2_mileage_claim(p_module text,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; nid bigint; cnt int;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 if not (public.aiu_module_v2_def() ? p_module) then raise exception 'Invalid module'; end if;
 if a.mileage<200 then raise exception 'Insufficient mileage'; end if;
 select count(*) into cnt from public.aiu_module_items where user_id=uid; if cnt>=500 then raise exception 'Module bag full'; end if;
 update public.aiu_tactical_module_accounts set mileage=mileage-200 where user_id=uid;
 nid:=public.aiu_module_v2_new_item(uid,p_module,4,'mileage');
 perform public.aiu_module_v2_bump(0);
 return jsonb_build_object('success',true,'item_id',nid,'status',public.aiu_module_v2_status());
end $$;

-- 강화: 룬식 표, 등급 차감(희귀 -2, 기밀 -4, Ω -6, 최저 1%), 실패 보정 없음. 다 찬 뒤 오름은 절반
create or replace function public.aiu_module_v2_enhance_rate(p_grade int,p_plus int,p_module text,p_fb int) returns int language sql immutable set search_path to '' as $$
select case when (array[100,100,100,85,70,60,50,40,30,25,20,15,10,8,5])[p_plus]>=100 then 100 else
 greatest(1,(array[100,100,100,85,70,60,50,40,30,25,20,15,10,8,5])[p_plus]-(array[0,0,2,4,6])[p_grade+1]-case when public.aiu_module_v2_def()->p_module->>0='spc' then 3 else 0 end) end $$;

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
   else k:=floor(random()*jsonb_array_length(v_subs))::int; s:=public.aiu_module_v2_sub_roll(array(select x from unnest(array['fire','crit','critpower','pierce','health','cool','range','speed','xp','boss','elite']) x where x<>(v_subs->k->>0)),it.grade);
    v_subs:=jsonb_set(v_subs,array[k::text,'1'],to_jsonb(round((v_subs->k->>1)::numeric+(s->>1)::numeric*0.5,4))); sub_ev:='up:'||(v_subs->k->>0); end if;
  end if;
  update public.aiu_module_items set plus=plus+1,fail_bonus=0,subs=v_subs where id=it.id returning * into it;
 end if;
 perform public.aiu_module_v2_bump(-cost);
 return jsonb_build_object('success',true,'ok',ok,'rate',rate,'cost',cost,'sub',sub_ev,'item_id',it.id,'plus',it.plus,'status',public.aiu_module_v2_status());
end $$;

create or replace function public.aiu_module_v2_fuse_rate(p_grade int,p_same boolean,p_module text) returns int language sql immutable set search_path to '' as $$
select (array[80,55,30,10])[p_grade+1]+case when p_same then 10 else 0 end-case when public.aiu_module_v2_def()->p_module->>0='spc' then 5 else 0 end $$;

-- 초월: 같은 Ω 모듈 1개 소모, 재료 부옵션 1개(p_take, 0부터)를 메인 부옵션 1칸(p_replace)과 바꿀 수 있음(null 이면 안 바꿈)
revoke all on function public.aiu_module_v2_transcend(bigint,bigint,bigint) from public, anon, authenticated;
create or replace function public.aiu_module_v2_transcend(p_item bigint,p_material bigint,p_take int,p_replace int,p_revision bigint) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; t public.aiu_module_items%rowtype; m public.aiu_module_items%rowtype; sub jsonb; v_subs jsonb; k text;
begin
 a:=public.aiu_module_v2_begin(p_revision);
 select * into t from public.aiu_module_items where id=p_item and user_id=uid for update; select * into m from public.aiu_module_items where id=p_material and user_id=uid for update;
 if t.id is null or m.id is null or t.id=m.id or t.grade<>4 or m.grade<>4 or t.module_id<>m.module_id or t.stars>=5 or m.equipped_slot is not null or m.locked then raise exception 'Invalid transcend'; end if;
 v_subs:=t.subs;
 if p_take is not null then
  if p_take<0 or p_take>=jsonb_array_length(m.subs) then raise exception 'Invalid sub'; end if;
  sub:=m.subs->p_take; k:=sub->>0;
  if k=t.module_id then raise exception 'Invalid sub'; end if;
  if p_replace is null or p_replace<0 or p_replace>jsonb_array_length(v_subs) or p_replace>3 then raise exception 'Invalid slot'; end if;
  -- 같은 종류가 메인에 있으면 그 칸만 바꿀 수 있음
  if exists(select 1 from jsonb_array_elements(v_subs) with ordinality x(v,o) where x.v->>0=k and (o-1)<>p_replace) then raise exception 'Same sub type'; end if;
  if p_replace=jsonb_array_length(v_subs) then v_subs:=v_subs||jsonb_build_array(sub); else v_subs:=jsonb_set(v_subs,array[p_replace::text],sub); end if;
 end if;
 delete from public.aiu_module_items where id=m.id; update public.aiu_module_items set stars=stars+1,subs=v_subs where id=t.id;
 perform public.aiu_module_v2_bump(0);
 return jsonb_build_object('success',true,'item_id',t.id,'stars',t.stars+1,'status',public.aiu_module_v2_status());
end $$;

-- 드롭 등급 확률
do $$ declare d text; o text:='probs:=case r.difficulty when 2 then array[25,35,27,11,2] when 1 then array[45,35,16,4,0] else array[70,25,5,0,0] end;';
begin d:=pg_get_functiondef('public.aiu_module_v2_claim_drops'::regproc);
 if position(o in d)=0 then raise exception 'drop pattern'; end if;
 execute replace(d,o,'probs:=case r.difficulty when 2 then array[40,33,20,6.5,0.5] when 1 then array[55,30,12,3,0] else array[75,22,3,0,0] end;'); end $$;

do $$ declare f text; begin
 execute 'revoke all on function public.aiu_module_v2_cap(text) from public, anon, authenticated';
 foreach f in array array['aiu_module_v2_mileage_claim(text,bigint)','aiu_module_v2_transcend(bigint,bigint,int,int,bigint)'] loop
  execute format('revoke all on function public.%s from public, anon',f); execute format('grant execute on function public.%s to authenticated',f); end loop;
end $$;
