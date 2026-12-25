-- TEST 전용(2026-12-25): 흑정석, 각성 회로, 모듈 각성, 고급 연구. 운영 DB에는 실행하지 않음.
-- 흑정석: 제로 섹터 최고 단계에서만. 하강 챕터 4 완주 3, 격전 Ω급 S등급 4, 봉쇄 붕괴 구역 탈환 2, 처형자 Lv.10 처치 3
-- 합성: 흑정석 30 = 각성 회로 1 (대성공 5% + 연구). 각성: Ω +15, 초월 1/3/5, 성공 100/50/25% + 연구, 재료 3/6/12, 실패 시 재료만 소모. 선택 변경은 100%
create table if not exists public.aiu_awaken(
  user_id uuid primary key references auth.users(id) on delete cascade,
  stone bigint not null default 0 check(stone>=0), circuit bigint not null default 0 check(circuit>=0),
  lv smallint[] not null default '{0,0,0,0,0,0,0,0}', draw smallint[], redrawn boolean not null default false,
  rev bigint not null default 0, updated_at timestamptz not null default now());
alter table public.aiu_awaken enable row level security;
revoke all on public.aiu_awaken from public,anon,authenticated;
alter table public.aiu_module_items add column if not exists aw smallint[] not null default '{}';

create or replace function public.aiu_awaken_row(p_user uuid) returns public.aiu_awaken language plpgsql security definer set search_path to '' as $f$
declare a public.aiu_awaken%rowtype; begin
  insert into public.aiu_awaken(user_id) values(p_user) on conflict do nothing;
  select * into strict a from public.aiu_awaken where user_id=p_user for update; return a; end $f$;
create or replace function public.aiu_awaken_view(a public.aiu_awaken) returns jsonb language sql immutable set search_path to '' as $f$
  select jsonb_build_object('stone',a.stone,'circuit',a.circuit,'lv',to_jsonb(a.lv),'draw',to_jsonb(a.draw),'redrawn',a.redrawn,'rev',a.rev,'cost',30+(select sum(x) from unnest(a.lv) x)/2) $f$;
create or replace function public.aiu_awaken_status() returns jsonb language plpgsql security definer set search_path to '' as $f$
begin if auth.uid() is null then raise exception 'Authentication required'; end if;
  return jsonb_build_object('success',true,'awaken',public.aiu_awaken_view(public.aiu_awaken_row(auth.uid()))); end $f$;
create or replace function public.aiu_awaken_begin(p_rev bigint) returns public.aiu_awaken language plpgsql security definer set search_path to '' as $f$
declare a public.aiu_awaken%rowtype; begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  perform public.aiu_require_combat_idle(auth.uid());
  a:=public.aiu_awaken_row(auth.uid());
  if p_rev is distinct from a.rev then raise exception 'Awaken revision conflict'; end if; return a; end $f$;

create or replace function public.aiu_awaken_synth(p_n integer,p_rev bigint) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare a public.aiu_awaken%rowtype; big integer; begin
  a:=public.aiu_awaken_begin(p_rev);
  if p_n is null or p_n not between 1 and 1000 then raise exception 'Invalid amount'; end if;
  if a.stone<p_n*30 then raise exception 'Insufficient stone'; end if;
  select count(*) into big from generate_series(1,p_n) i where random()*100<5+a.lv[6];
  update public.aiu_awaken set stone=stone-p_n*30,circuit=circuit+p_n+big,rev=rev+1,updated_at=now() where user_id=a.user_id returning * into a;
  return jsonb_build_object('success',true,'made',p_n+big,'great',big,'awaken',public.aiu_awaken_view(a)); end $f$;

create or replace function public.aiu_awaken_module(p_item bigint,p_stage integer,p_pick integer,p_revision bigint) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare m public.aiu_tactical_module_accounts%rowtype; a public.aiu_awaken%rowtype; it public.aiu_module_items%rowtype; n integer; cost integer; rate integer; chg boolean; ok boolean; begin
  m:=public.aiu_module_v2_begin(p_revision); a:=public.aiu_awaken_row(auth.uid());
  select * into it from public.aiu_module_items where id=p_item and user_id=auth.uid() for update; if not found then raise exception 'Module not owned'; end if;
  if p_stage is null or p_stage not between 1 and 3 or p_pick is null or p_pick not in (0,1) then raise exception 'Invalid awaken'; end if;
  n:=cardinality(it.aw); chg:=p_stage<=n;
  if it.grade<>4 or it.plus<>15 or it.stars<(array[1,3,5])[p_stage] or p_stage>n+1 then raise exception 'Awaken locked'; end if;
  if chg and it.aw[p_stage]=p_pick then raise exception 'Invalid awaken'; end if;
  cost:=(array[3,6,12])[p_stage]; if a.circuit<cost then raise exception 'Insufficient circuit'; end if;
  rate:=case when chg then 100 else least(100,(array[100,50,25])[p_stage]+a.lv[7]) end; ok:=random()*100<rate;
  update public.aiu_awaken set circuit=circuit-cost,rev=rev+1,updated_at=now() where user_id=a.user_id returning * into a;
  if ok then
    if chg then it.aw[p_stage]:=p_pick; else it.aw:=it.aw||p_pick::smallint; end if;
    update public.aiu_module_items set aw=it.aw,locked=true where id=it.id;
  end if;
  perform public.aiu_module_v2_bump(0);
  return jsonb_build_object('success',true,'ok',ok,'rate',rate,'cost',cost,'changed',chg,'item_id',it.id,'awaken',public.aiu_awaken_view(a),'status',public.aiu_module_v2_status()); end $f$;

create or replace function public.aiu_awaken_deal(p_lv smallint[]) returns smallint[] language sql volatile set search_path to '' as $f$
  select array_agg(i) from (select (o-1)::smallint i from unnest(p_lv) with ordinality t(v,o) where v<10 order by random() limit 3) x $f$;
create or replace function public.aiu_awaken_research(p_op text,p_pick integer,p_rev bigint) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare a public.aiu_awaken%rowtype; c integer; i integer; d smallint[]; begin
  a:=public.aiu_awaken_begin(p_rev);
  if p_op='draw' then
    if a.draw is not null then raise exception 'Research open'; end if;
    d:=public.aiu_awaken_deal(a.lv); if d is null then raise exception 'Research complete'; end if;
    c:=30+(select sum(x) from unnest(a.lv) x)/2; if a.stone<c then raise exception 'Insufficient stone'; end if;
    update public.aiu_awaken set stone=stone-c,draw=d,redrawn=false,rev=rev+1,updated_at=now() where user_id=a.user_id returning * into a;
  elsif p_op='redraw' then
    if a.draw is null or a.redrawn then raise exception 'Redraw used'; end if; if a.stone<10 then raise exception 'Insufficient stone'; end if;
    update public.aiu_awaken set stone=stone-10,draw=public.aiu_awaken_deal(a.lv),redrawn=true,rev=rev+1,updated_at=now() where user_id=a.user_id returning * into a;
  elsif p_op='pick' then
    if a.draw is null or p_pick is null or not (p_pick=any(a.draw)) then raise exception 'Invalid research'; end if; i:=p_pick+1;
    if a.lv[i]>=10 then raise exception 'Invalid research'; end if; a.lv[i]:=a.lv[i]+1;
    update public.aiu_awaken set lv=a.lv,draw=null,redrawn=false,rev=rev+1,updated_at=now() where user_id=a.user_id returning * into a;
  else raise exception 'Invalid operation'; end if;
  return jsonb_build_object('success',true,'awaken',public.aiu_awaken_view(a)); end $f$;

create or replace function public.aiu_awaken_plus(e jsonb,k text,v numeric) returns jsonb language sql immutable set search_path to '' as $f$ select jsonb_set(e,array[k],to_jsonb(round(coalesce((e->>k)::numeric,0)+v,4)),true) $f$;
CREATE OR REPLACE FUNCTION public.aiu_module_v2_effects(p_uid uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare e jsonb:='{}'::jsonb; it record; s jsonb; c text; n int; b jsonb:='{}'::jsonb; d jsonb:=public.aiu_module_v2_def();
 sets jsonb:='{"atk":[["fire",0.06],["critpower",0.25]],"sur":[["health",0.08],["armor",0.10]],"tec":[["cool",0.04],["range",0.20]],"mob":[["speed",0.06],["magnet",0.50]],"grw":[["xp",0.08],["credit",0.25]],"spc":[["elite",0.08],["boss",0.25]]}'::jsonb;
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
 for it in select distinct on (i.module_id) i.* from public.aiu_module_items i join public.aiu_tactical_module_accounts a on a.user_id=i.user_id where i.user_id=p_uid and i.equipped_slot is not null and i.equipped_slot<=a.slot_count order by i.module_id,i.equipped_slot loop
  if cardinality(it.aw)>=1 then
   if it.aw[1]=0 then b:=public.aiu_awaken_plus(b,it.module_id,0.03); else for s in select * from jsonb_array_elements(it.subs) loop b:=public.aiu_awaken_plus(b,s->>0,0.01); end loop; end if;
  end if;
  if cardinality(it.aw)>=2 then b:=case when it.aw[2]=0 then public.aiu_awaken_plus(b,'range',0.05) else public.aiu_awaken_plus(b,'cool',0.04) end; end if;
  if cardinality(it.aw)>=3 then b:=public.aiu_awaken_plus(b,'aw_'||(d->it.module_id->>0)||it.aw[3],0.1); end if;
 end loop;
 for c in select jsonb_object_keys(b) loop e:=public.aiu_awaken_plus(e,c,(b->>c)::numeric); end loop;
 return jsonb_build_object('_v2',1,'e',e);
end $function$;

CREATE OR REPLACE FUNCTION public.aiu_module_v2_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
 a:=public.aiu_module_v2_ensure();
 return jsonb_build_object('v2',true,'slots',a.slot_count,'revision',a.revision,'parts',a.parts,'pity',a.pity100,'mileage',a.mileage,'auto_dismantle',a.auto_dismantle,
  'items',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'m',i.module_id,'g',i.grade,'p',i.plus,'s',i.stars,'subs',i.subs,'fb',i.fail_bonus,'slot',i.equipped_slot,'lk',i.locked,'aw',to_jsonb(i.aw)) order by i.grade desc,i.plus desc,i.id) from public.aiu_module_items i where i.user_id=uid),'[]'::jsonb),
  'effects',public.aiu_module_v2_effects(uid));
end $function$;

CREATE OR REPLACE FUNCTION public.aiu_module_v2_lock(p_item bigint, p_locked boolean, p_revision bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin a:=public.aiu_module_v2_begin(p_revision);
 if not coalesce(p_locked,false) and exists(select 1 from public.aiu_module_items where id=p_item and user_id=uid and cardinality(aw)>0) then raise exception 'Awakened module'; end if;
 update public.aiu_module_items set locked=coalesce(p_locked,false) where id=p_item and user_id=uid; if not found then raise exception 'Module not owned'; end if;
 perform public.aiu_module_v2_bump(0); return jsonb_build_object('success',true,'status',public.aiu_module_v2_status()); end $function$;

CREATE OR REPLACE FUNCTION public.aiu_zero_grant(p_user uuid, r jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.player_saves%rowtype; g jsonb; w jsonb; k text; n bigint; v bigint; begin
  select * into strict s from public.player_saves where user_id=p_user for update;
  g:=s.save_data->'progression'; w:=s.save_data->'profile'; v:=s.save_version;
  if exists(select 1 from jsonb_each(r) e where (e.value#>>'{}')::bigint>0) then
    for k,n in select e.key,(e.value#>>'{}')::bigint from jsonb_each(r) e loop
      if n<=0 then continue; end if;
      if k='credits' then w:=jsonb_set(w,'{credits}',to_jsonb(public.aiu_r130_num(w->'credits')+n),true);
      elsif k='parts' then perform public.aiu_module_v2_ensure(); perform public.aiu_module_v2_bump(n);
      elsif k='blackstone' then perform public.aiu_awaken_row(p_user); update public.aiu_awaken set stone=stone+n,rev=rev+1,updated_at=now() where user_id=p_user;
      elsif k in ('cores','alloy','tacticalData','residualCore','prisms','moduleTickets') then g:=jsonb_set(g,array[k],to_jsonb(public.aiu_r130_num(g->k)+n),true);
      else raise exception 'Unknown reward'; end if;
    end loop;
    update public.player_saves set save_data=s.save_data||jsonb_build_object('profile',w,'progression',g) where user_id=p_user returning save_data,save_version into s.save_data,v;
  end if;
  return jsonb_build_object('save_data',s.save_data,'save_version',v);
end $function$;

CREATE OR REPLACE FUNCTION public.aiu_zero_view(p_user uuid, z aiu_zero_state)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
select jsonb_build_object('success',true,'left',public.aiu_zero_left(p_user),'corr',(select jsonb_agg(round(x,3) order by o) from unnest(z.corr) with ordinality t(x,o)),'assign',z.assign,'got',to_jsonb(z.got),
 'nem',jsonb_build_object('lv',z.nem_lv,'wd',round(z.nem_wd,4),'met',z.nem_met),
 'prism',not exists(select 1 from public.aiu_zero_runs r where r.user_id=p_user and r.prism and r.day=(now() at time zone 'Asia/Seoul')::date),
 'reset',greatest(0,extract(epoch from (((z.week+7)::timestamp at time zone 'Asia/Seoul')-now()))::integer),
 'day_left',86400-extract(epoch from (now() at time zone 'Asia/Seoul')::time)::integer,
 'module',public.aiu_module_v2_effects(p_user),'research',coalesce((select to_jsonb(lv) from public.aiu_awaken where user_id=p_user),'[0,0,0,0,0,0,0,0]'::jsonb)) $function$;

CREATE OR REPLACE FUNCTION public.aiu_zero_finish(p_run uuid, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); q public.aiu_zero_runs%rowtype; z public.aiu_zero_state%rowtype; r jsonb:='{}'::jsonb; el numeric; w text; i integer; n integer; m numeric:=1; cm numeric; k text; ch integer; b integer; ln integer; lv integer; nr text; wd numeric; cnt boolean:=false; pr boolean:=false; rl smallint[]; bs integer:=0; nl integer; g integer; t numeric; gm numeric; c0 numeric; cv numeric; dead boolean; pc jsonb; pv jsonb:='{"swarm":0.5,"rush":0.6,"blood":0.8,"dark":0.6,"bomb":1,"elite":1.2}'::jsonb; d date:=(now() at time zone 'Asia/Seoul')::date; begin
  if uid is null then raise exception 'Authentication required'; end if;
  perform public.aiu_require_combat_idle(uid);
  select * into q from public.aiu_zero_runs where run_id=p_run and user_id=uid for update;
  if not found then raise exception 'Unknown run'; end if;
  z:=public.aiu_zero_touch(uid);
  if q.done_at is not null then return public.aiu_zero_view(uid,z)||public.aiu_zero_grant(uid,'{}'::jsonb)||jsonb_build_object('rewards',q.rewards,'duplicate',true); end if;
  if jsonb_typeof(p) is distinct from 'object' or q.begun_at<now()-interval '6 hours' then raise exception 'Invalid result'; end if;
  el:=extract(epoch from (now()-q.begun_at)); w:=p->>'w'; b:=greatest(0,least(3,coalesce((p->>'brk')::integer,0)));
  nr:=p#>>'{nem,r}'; wd:=greatest(0,least(1,coalesce((p#>>'{nem,wd}')::numeric,1))); lv:=z.nem_lv; nl:=z.nem_lv; rl:=coalesce((select x.lv from public.aiu_awaken x where x.user_id=uid),'{0,0,0,0,0,0,0,0}');
  if nr is not null and nr not in ('win','run','lose') then raise exception 'Invalid result'; end if;
  if q.kind='deep' then
    if jsonb_typeof(p->'rooms') is distinct from 'array' or jsonb_typeof(p->'pacts') is distinct from 'array' then raise exception 'Invalid result'; end if;
    pc:=p->'pacts'; ch:=(q.arg->>'chap')::integer; cm:=1+ch*0.35; ln:=jsonb_array_length(p->'rooms');
    if w is null or w not in ('win','out','fail') or ln>6 or (w='win' and ln<>6) or (w='out' and ln<1) then raise exception 'Invalid result'; end if;
    if jsonb_array_length(pc)>5 or (select count(distinct y->>0)<>count(*) or count(distinct y->>1)<>count(*) from jsonb_array_elements(pc) y) or exists(select 1 from jsonb_array_elements(pc) y where not (pv ? (y->>1)) or (y->>0)::integer not between 1 and 5 or (y->>0)::integer>ln) then raise exception 'Invalid result'; end if;
    n:=0;
    for i in 0..ln-1 loop
      k:=p->'rooms'->>i; if k is null or k not in ('relic','elite','train','supply','shop','heal') then raise exception 'Invalid result'; end if;
      if k in ('shop','heal') then continue; end if; n:=n+1;
      select 1+coalesce(sum((pv->>(y->>1))::numeric),0) into m from jsonb_array_elements(pc) y where (y->>0)::integer<=i;
      r:=public.aiu_zero_add(r,jsonb_build_object('credits',(500+i*110)*cm,'parts',(9+i*3)*cm)||(case when k='elite' then jsonb_build_object('alloy',2*cm,'tacticalData',3*cm) else '{}'::jsonb end),m);
    end loop;
    if el<(n*4+(case when w='win' then 8 else 0 end)) then raise exception 'Too fast'; end if;
    if nr='win' then r:=public.aiu_zero_add(r,public.aiu_zero_bounty(lv)); end if;
    select 1+coalesce(sum((pv->>(y->>1))::numeric),0) into m from jsonb_array_elements(pc) y;
    if w='win' then
      r:=public.aiu_zero_add(r,jsonb_build_object('credits',4500*cm,'parts',55*cm,'alloy',5*cm,'tacticalData',6*cm),m*(case when b&2=2 then 1.5 else 1 end));
      pr:=not exists(select 1 from public.aiu_zero_runs y where y.user_id=uid and y.prism and y.day=d);
      r:=public.aiu_zero_add(r,jsonb_build_object('moduleTickets',(case when ch>1 then 2 else 1 end))||(case when pr then '{"prisms":10}'::jsonb else '{}'::jsonb end));
    elsif w='fail' then
      if jsonb_array_length(pc)>0 then r:='{}'::jsonb; else select coalesce(jsonb_object_agg(e.key,floor((e.value#>>'{}')::numeric/2)) filter(where floor((e.value#>>'{}')::numeric/2)>0),'{}'::jsonb) into r from jsonb_each(r) e; end if;
    end if;
    cnt:=r<>'{}'::jsonb;
  elsif q.kind='raid' then
    i:=(q.arg->>'rd')::integer; t:=(p->>'t')::numeric;
    if w='win' then
      if t is null or t<5 or t>95+2*rl[4] or el<t-1 then raise exception 'Too fast'; end if;
      g:=(case when t<=38 then 0 when t<=52 then 1 when t<=70 then 2 else 3 end); gm:=(array[1.5,1.25,1,0.8])[g+1]*(case when b&2=2 then 1.5 else 1 end);
      r:=public.aiu_zero_add(r,jsonb_build_object('credits',(array[6000,11000,18000])[i+1],'alloy',(array[6,11,18])[i+1],'tacticalData',(array[6,11,18])[i+1],'residualCore',(array[8,15,25])[i+1]),gm);
      if i=2 or g=0 then r:=public.aiu_zero_add(r,jsonb_build_object('moduleTickets',(case when i=2 and g=0 then 2 else 1 end))); end if; cnt:=true;
    elsif w is distinct from 'fail' then raise exception 'Invalid result'; end if;
  elsif q.kind='hold' then
    i:=(q.arg->>'s')::integer; c0:=(q.arg->>'c')::numeric; dead:=(q.arg->>'dead')::boolean; cm:=1+(i/5)*0.35;
    if w='win' then
      if el<5 then raise exception 'Too fast'; end if;
      if dead then r:=public.aiu_zero_add(r,jsonb_build_object('credits',5000*cm,'alloy',6*cm),(case when b&2=2 then 1.5 else 1 end)); r:=public.aiu_zero_add(r,'{"moduleTickets":1}'::jsonb); z.corr[i+1]:=35;
      else r:=public.aiu_zero_add(r,jsonb_build_object('credits',2200*cm,'alloy',2*cm,'parts',25*cm)); cv:=greatest(0,c0-3*round(8+c0*0.12),least(100,coalesce((p->>'cv')::numeric,c0))); z.corr[i+1]:=greatest(0,round(cv-40)); end if;
      cnt:=true; if nr='win' then r:=public.aiu_zero_add(r,public.aiu_zero_bounty(lv)); end if;
    elsif w='lost' and not dead then z.corr[i+1]:=100; z.assign:=z.assign-(i::text);
    elsif w is distinct from 'fail' then raise exception 'Invalid result'; end if;
  else
    if nr is null then raise exception 'Invalid result'; end if;
    if nr='win' then
      if el<5 then raise exception 'Too fast'; end if; r:=public.aiu_zero_bounty(lv); cnt:=true;
    end if;
  end if;
  if nr is not null then z.nem_met:=true; z.nem_lv:=(case nr when 'win' then 1 when 'run' then least(10,lv+1) else least(10,lv+2) end); z.nem_wd:=(case nr when 'win' then 1 else wd end); end if;
  /* 흑정석: 최고 단계에서만 */
  if cnt then
    if q.kind='deep' and w='win' and (q.arg->>'chap')::integer=3 then bs:=3;
    elsif q.kind='raid' and w='win' and i=2 and g=0 then bs:=4+(case when public.aiu_module_v2_effects(uid)->'e' ? 'aw_grw1' then 1 else 0 end);
    elsif q.kind='hold' and w='win' and dead then bs:=2; end if;
    if nr='win' and nl>=10 then bs:=bs+3; end if;
    if bs>0 then r:=r||jsonb_build_object('blackstone',bs); end if;
    if rl[8]>0 and r ? 'credits' then r:=jsonb_set(r,'{credits}',to_jsonb(floor((r->>'credits')::numeric*(1+0.05*rl[8])))); end if;
  end if;
  if cnt and (public.aiu_zero_left(uid)->>q.kind)::integer<1 then raise exception 'Daily limit'; end if;
  update public.aiu_zero_state set corr=z.corr,assign=z.assign,nem_lv=z.nem_lv,nem_wd=z.nem_wd,nem_met=z.nem_met,updated_at=now() where user_id=uid returning * into z;
  update public.aiu_zero_runs set done_at=now(),day=d,counted=cnt,prism=pr,payload=p,rewards=r where run_id=p_run;
  return public.aiu_zero_grant(uid,r)||public.aiu_zero_view(uid,z)||jsonb_build_object('rewards',r);
end $function$;

-- 시험용 쿠폰 AIUAWAKE: 흑정석 600, 각성 회로 60, Ω +15 모듈 3개(초월 5, 3, 1). TEST에서 각성 화면을 확인하기 위한 것
insert into public.aiu_coupons(code,rewards) values('AIUAWAKE','{"credits":1000}') on conflict(code) do nothing;
create or replace function public.aiu_awaken_coupon() returns trigger language plpgsql security definer set search_path to '' as $f$
declare x record; i bigint; begin
  if new.code='AIUAWAKE' then
    perform public.aiu_awaken_row(new.user_id); update public.aiu_awaken set stone=stone+600,circuit=circuit+60,rev=rev+1 where user_id=new.user_id;
    for x in select * from (values('fire',5),('boss',3),('health',1)) v(m,s) loop i:=public.aiu_module_v2_new_item(new.user_id,x.m,4,'coupon'); update public.aiu_module_items set plus=15,stars=x.s where id=i; end loop;
    update public.aiu_tactical_module_accounts set revision=revision+1 where user_id=new.user_id;
  end if; return new; end $f$;
drop trigger if exists aiu_awaken_coupon on public.aiu_coupon_redemptions;
create trigger aiu_awaken_coupon after insert on public.aiu_coupon_redemptions for each row execute function public.aiu_awaken_coupon();

do $g$ declare r record; begin
  for r in select p.oid::regprocedure s,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'aiu\_awaken%' loop
    execute format('revoke all on function %s from public,anon,authenticated',r.s);
    if r.proname in('aiu_awaken_status','aiu_awaken_synth','aiu_awaken_module','aiu_awaken_research') then execute format('grant execute on function %s to authenticated',r.s); end if;
  end loop; end $g$;
notify pgrst,'reload schema';
