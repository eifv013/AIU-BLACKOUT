-- 전술 모듈 v2: 아이템 단위 모듈(등급, 강화 +0~15, 부옵션, 초월 ★), 뽑기, 합성, 강화, 분해, 전투 드롭
alter table public.aiu_tactical_module_accounts
  add column if not exists parts bigint not null default 0 check (parts>=0),
  add column if not exists pity integer not null default 0 check (pity between 0 and 50),
  add column if not exists auto_dismantle boolean not null default false,
  add column if not exists v2 boolean not null default false,
  add column if not exists pulls bigint not null default 0;

create table if not exists public.aiu_module_items(
  id bigserial primary key,
  user_id uuid not null,
  module_id text not null,
  grade smallint not null check (grade between 0 and 4),
  plus smallint not null default 0 check (plus between 0 and 15),
  stars smallint not null default 0 check (stars between 0 and 5),
  subs jsonb not null default '[]'::jsonb,
  fail_bonus smallint not null default 0 check (fail_bonus between 0 and 100),
  equipped_slot smallint check (equipped_slot between 1 and 8),
  locked boolean not null default false,
  source text not null default 'gacha',
  created_at timestamptz not null default now());
create index if not exists aiu_module_items_user on public.aiu_module_items(user_id);
create unique index if not exists aiu_module_items_slot on public.aiu_module_items(user_id,equipped_slot) where equipped_slot is not null;
alter table public.aiu_module_items enable row level security;
revoke all on public.aiu_module_items from anon, authenticated;

create table if not exists public.aiu_module_drop_claims(
  run_id uuid primary key, user_id uuid not null, items jsonb not null default '[]'::jsonb, created_at timestamptz not null default now());
alter table public.aiu_module_drop_claims enable row level security;
revoke all on public.aiu_module_drop_claims from anon, authenticated;

-- 모듈 정의: 분류, Ω +15 최대 수치(비율)
create or replace function public.aiu_module_v2_def() returns jsonb language sql immutable set search_path to '' as $$
select '{"fire":["atk",0.18],"crit":["atk",0.09],"critpower":["atk",0.27],"pierce":["atk",0.20],
"health":["sur",0.22],"armor":["sur",0.08],"heal":["sur",0.20],"barrier":["sur",0.25],
"cool":["tec",0.09],"range":["tec",0.18],"duration":["tec",0.20],"velocity":["tec",0.30],
"speed":["mob",0.12],"magnet":["mob",0.35],"evade":["mob",0.08],"slowres":["mob",0.30],
"xp":["grw",0.20],"credit":["grw",0.30],"core":["grw",0.20],"mastery":["grw",0.30],
"boss":["spc",0.25],"elite":["spc",0.25],"shield":["spc",0.30],"artifact":["spc",0.08]}'::jsonb $$;

create or replace function public.aiu_module_v2_value(p_id text,p_grade int,p_plus int,p_stars int) returns numeric language sql immutable set search_path to '' as $$
select round(((public.aiu_module_v2_def()->p_id->>1)::numeric*(array[0.4,0.55,0.7,0.85,1.0])[p_grade+1]*(0.3+0.7*p_plus/15.0)*(1+0.05*p_stars))::numeric,4) $$;

-- 부옵션 한 번 굴리기(비율). Ω는 1.5배
create or replace function public.aiu_module_v2_sub_roll(p_exclude text[],p_grade int) returns jsonb language plpgsql volatile set search_path to '' as $$
declare r record; k text; lo numeric; hi numeric; pool text[]:=array['fire','crit','critpower','pierce','health','cool','range','speed','xp','boss','elite'];
 lows numeric[]:=array[1,1,2,1,1,1,1,1,1,2,2]; highs numeric[]:=array[3,2,5,3,3,2,3,2,3,4,4]; cand int[]; i int; pick int; v numeric;
begin
 cand:=array(select g from generate_subscripts(pool,1) g where not (pool[g]=any(coalesce(p_exclude,'{}'))));
 if cardinality(cand)=0 then return null; end if;
 pick:=cand[1+floor(random()*cardinality(cand))::int];
 v:=round((lows[pick]+random()*(highs[pick]-lows[pick]))::numeric,1)*(case when p_grade=4 then 1.5 else 1 end);
 return jsonb_build_array(pool[pick],round(v/100,4));
end $$;

create or replace function public.aiu_module_v2_new_item(p_uid uuid,p_module text,p_grade int,p_source text) returns bigint language plpgsql volatile security definer set search_path to '' as $$
declare v_subs jsonb:='[]'::jsonb; ex text[]; s jsonb; i int; nid bigint;
begin
 if not (public.aiu_module_v2_def() ? p_module) or p_grade not between 0 and 4 then raise exception 'Invalid module item'; end if;
 ex:=array[p_module];
 for i in 1..p_grade loop s:=public.aiu_module_v2_sub_roll(ex,p_grade); exit when s is null; v_subs:=v_subs||jsonb_build_array(s); ex:=ex||(s->>0); end loop;
 insert into public.aiu_module_items(user_id,module_id,grade,subs,source) values(p_uid,p_module,p_grade,v_subs,p_source) returning id into nid;
 return nid;
end $$;

-- 모듈 종류 뽑기: 특수 분류는 절반 확률
create or replace function public.aiu_module_v2_roll_module() returns text language plpgsql volatile set search_path to '' as $$
declare d jsonb:=public.aiu_module_v2_def(); k text; w numeric; tot numeric:=0; r numeric;
begin
 for k in select jsonb_object_keys(d) loop tot:=tot+case when d->k->>0='spc' then 0.5 else 1 end; end loop;
 r:=random()*tot;
 for k in select jsonb_object_keys(d) order by 1 loop w:=case when d->k->>0='spc' then 0.5 else 1 end; if r<w then return k; end if; r:=r-w; end loop;
 return 'fire';
end $$;

create or replace function public.aiu_module_v2_roll_grade(p numeric[]) returns int language plpgsql volatile set search_path to '' as $$
declare r numeric:=random()*100; i int;
begin for i in 1..5 loop if r<p[i] then return i-1; end if; r:=r-p[i]; end loop; return 0; end $$;

-- 장착 효과(전투 스냅샷): 주 효과 + 부옵션 + 세트
create or replace function public.aiu_module_v2_effects(p_uid uuid) returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare e jsonb:='{}'::jsonb; it record; s jsonb; c text; n int; d jsonb:=public.aiu_module_v2_def();
 sets jsonb:='{"atk":[["fire",0.06],["critpower",0.15]],"sur":[["health",0.08],["armor",0.06]],"tec":[["cool",0.04],["range",0.12]],"mob":[["speed",0.06],["magnet",0.30]],"grw":[["xp",0.08],["credit",0.15]],"spc":[["elite",0.08],["boss",0.15]]}'::jsonb;
begin
 for it in select i.* from public.aiu_module_items i join public.aiu_tactical_module_accounts a on a.user_id=i.user_id where i.user_id=p_uid and i.equipped_slot is not null and i.equipped_slot<=a.slot_count loop
  e:=jsonb_set(e,array[it.module_id],to_jsonb(coalesce((e->>it.module_id)::numeric,0)+public.aiu_module_v2_value(it.module_id,it.grade,it.plus,it.stars)));
  for s in select * from jsonb_array_elements(it.subs) loop e:=jsonb_set(e,array[s->>0],to_jsonb(coalesce((e->>(s->>0))::numeric,0)+(s->>1)::numeric)); end loop;
 end loop;
 for c,n in select d->i.module_id->>0, count(*) from public.aiu_module_items i join public.aiu_tactical_module_accounts a on a.user_id=i.user_id where i.user_id=p_uid and i.equipped_slot is not null and i.equipped_slot<=a.slot_count group by 1 loop
  if n>=2 then e:=jsonb_set(e,array[sets->c->0->>0],to_jsonb(coalesce((e->>(sets->c->0->>0))::numeric,0)+(sets->c->0->>1)::numeric)); end if;
  if n>=4 then e:=jsonb_set(e,array[sets->c->1->>0],to_jsonb(coalesce((e->>(sets->c->1->>0))::numeric,0)+(sets->c->1->>1)::numeric)); end if;
 end loop;
 select coalesce(jsonb_object_agg(k,round(least(1,(v#>>'{}')::numeric),4)),'{}'::jsonb) into e from jsonb_each(e) x(k,v);
 return jsonb_build_object('_v2',1,'e',e);
end $$;

-- 계정 준비 + 예전 모듈(레벨)을 아이템으로 한 번 옮김
create or replace function public.aiu_module_v2_ensure() returns public.aiu_tactical_module_accounts language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype; r record; nid bigint;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform public.aiu_tactical_module_status();
 select * into strict a from public.aiu_tactical_module_accounts where user_id=uid for update;
 if not a.v2 then
  for r in select * from public.aiu_tactical_module_inventory where user_id=uid order by equipped_slot nulls last, module_id loop
   nid:=public.aiu_module_v2_new_item(uid,r.module_id,0,'migrate');
   update public.aiu_module_items set plus=least(15,round((greatest(1,r.level)-1)*15/9.0)::int),equipped_slot=r.equipped_slot where id=nid;
  end loop;
  update public.aiu_tactical_module_accounts set v2=true,revision=revision+1 where user_id=uid returning * into a;
 end if;
 return a;
end $$;

create or replace function public.aiu_module_v2_status() returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
 a:=public.aiu_module_v2_ensure();
 return jsonb_build_object('v2',true,'slots',a.slot_count,'revision',a.revision,'parts',a.parts,'pity',a.pity,'auto_dismantle',a.auto_dismantle,
  'items',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'m',i.module_id,'g',i.grade,'p',i.plus,'s',i.stars,'subs',i.subs,'fb',i.fail_bonus,'slot',i.equipped_slot,'lk',i.locked) order by i.grade desc,i.plus desc,i.id) from public.aiu_module_items i where i.user_id=uid),'[]'::jsonb),
  'effects',public.aiu_module_v2_effects(uid));
end $$;
