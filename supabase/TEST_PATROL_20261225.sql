-- 2026-12-25 (TEST) 순찰 보상 6종. 크레딧과 에테르는 그대로, 모듈 부품 6, 변칙 합금 0.5, 전술 데이터 코어 0.5, 잔류핵 0.5 (1시간당). 지급은 aiu_zero_grant 공용
create or replace function public.aiu_patrol_items(p_sec integer,p_unl integer) returns jsonb language sql immutable set search_path to '' as $f$
 select jsonb_build_object('credits',floor(p_sec/3600.0*(200+60*p_unl))::bigint,'cores',floor(p_sec/7200.0)::bigint,'parts',floor(p_sec/600.0)::bigint,'alloy',floor(p_sec/7200.0)::bigint,'tacticalData',floor(p_sec/7200.0)::bigint,'residualCore',floor(p_sec/7200.0)::bigint) $f$;
revoke all on function public.aiu_patrol_items(integer,integer) from public,anon,authenticated;

create or replace function public.aiu_ad_status_r137()
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'Asia/Seoul')::date; c jsonb; tot integer; st jsonb; ps timestamptz; sd jsonb; sec integer; unl integer; rate integer;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  select coalesce(jsonb_object_agg(a.kind,a.n),'{}'::jsonb),coalesce(sum(a.n),0)::integer into c,tot from public.aiu_ad_counts a where a.user_id=uid and a.day=d;
  if exists(select 1 from public.aiu_module_ad_pulls p where p.user_id=uid and p.day=d) then tot:=tot+1; c:=c||jsonb_build_object('gacha',1); end if;
  select coalesce(jsonb_agg(s.step order by s.step),'[]'::jsonb) into st from public.aiu_ad_steps s where s.user_id=uid and s.day=d;
  insert into public.aiu_patrol(user_id) values(uid) on conflict do nothing;
  select p.since into ps from public.aiu_patrol p where p.user_id=uid;
  select save_data into sd from public.player_saves where user_id=uid;
  unl:=greatest(0,least(40,coalesce((sd#>>'{progression,sectorUnlocked}')::integer,0)));
  rate:=200+60*unl;
  sec:=least(28800,greatest(0,floor(extract(epoch from (now()-ps)))::integer));
  return jsonb_build_object('success',true,'day',d,'counts',c,'total',tot,'steps',st,
    'patrol',jsonb_build_object('sec',sec,'cap',28800,'rate',rate,'credits',floor(sec/3600.0*rate)::bigint,'cores',floor(sec/3600.0*0.5)::bigint,'items',public.aiu_patrol_items(sec,unl),'ad',public.aiu_patrol_items(7200,unl)));
end $$;

create or replace function public.aiu_ad_claim_r137(p_kind text,p_arg text,p_version bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'Asia/Seoul')::date; s public.player_saves%rowtype; cap integer; used integer; g jsonb; w jsonb; v bigint; it jsonb; r jsonb; battle boolean;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  cap:=case p_kind when 'prism' then 1 when 'credit' then 3 when 'core' then 2 when 'topup' then 3 when 'patrol' then 1 when 'revive' then 30 when 'reroll' then 30 else null end;
  if cap is null then raise exception 'Unknown ad'; end if;
  battle:=p_kind in ('revive','reroll');
  if not battle then perform public.aiu_require_combat_idle(uid); end if;
  select * into strict s from public.player_saves where user_id=uid for update;
  if not battle and s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
  insert into public.aiu_ad_counts(user_id,day,kind,n) values(uid,d,p_kind,0) on conflict do nothing;
  select a.n into used from public.aiu_ad_counts a where a.user_id=uid and a.day=d and a.kind=p_kind for update;
  if used>=cap then raise exception 'Ad limit reached'; end if;
  g:=s.save_data->'progression'; w:=s.save_data->'profile'; v:=s.save_version;
  if p_kind='prism' then g:=jsonb_set(g,'{prisms}',to_jsonb(coalesce((g->>'prisms')::bigint,0)+10),true);
  elsif p_kind='credit' then w:=jsonb_set(w,'{credits}',to_jsonb(coalesce((w->>'credits')::bigint,0)+1000),true);
  elsif p_kind='core' then g:=jsonb_set(g,'{cores}',to_jsonb(coalesce((g->>'cores')::bigint,0)+5),true);
  elsif p_kind='topup' then
    if p_arg='credits' then w:=jsonb_set(w,'{credits}',to_jsonb(coalesce((w->>'credits')::bigint,0)+1000),true);
    elsif p_arg in ('cores','alloy','tacticalData','residualCore') then g:=jsonb_set(g,array[p_arg],to_jsonb(coalesce((g->>p_arg)::bigint,0)+3),true);
    else raise exception 'Unknown resource'; end if;
  end if;
  update public.aiu_ad_counts a set n=used+1 where a.user_id=uid and a.day=d and a.kind=p_kind;
  if p_kind='patrol' then
    it:=public.aiu_patrol_items(7200,greatest(0,least(40,coalesce((g->>'sectorUnlocked')::integer,0)))); r:=public.aiu_zero_grant(uid,it);
    return jsonb_build_object('success',true,'kind',p_kind,'items',it)||r||jsonb_build_object('status',public.aiu_ad_status_r137());
  end if;
  if not battle then
    update public.player_saves set save_data=s.save_data||jsonb_build_object('profile',w,'progression',g) where user_id=uid returning save_data,save_version into s.save_data,v;
    return jsonb_build_object('success',true,'kind',p_kind,'save_data',s.save_data,'save_version',v,'status',public.aiu_ad_status_r137());
  end if;
  return jsonb_build_object('success',true,'kind',p_kind,'status',public.aiu_ad_status_r137());
end $$;

create or replace function public.aiu_patrol_claim_r137(p_version bigint)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare uid uuid:=auth.uid(); s public.player_saves%rowtype; ps timestamptz; sec integer; it jsonb; r jsonb;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  perform public.aiu_require_combat_idle(uid);
  select * into strict s from public.player_saves where user_id=uid for update;
  if s.save_version is distinct from p_version then raise exception 'Save version conflict'; end if;
  insert into public.aiu_patrol(user_id) values(uid) on conflict do nothing;
  select p.since into ps from public.aiu_patrol p where p.user_id=uid for update;
  sec:=least(28800,greatest(0,floor(extract(epoch from (now()-ps)))::integer));
  if sec<600 then raise exception 'Patrol not ready'; end if;
  it:=public.aiu_patrol_items(sec,greatest(0,least(40,coalesce((s.save_data#>>'{progression,sectorUnlocked}')::integer,0))));
  update public.aiu_patrol p set since=now() where p.user_id=uid;
  r:=public.aiu_zero_grant(uid,it);
  return jsonb_build_object('success',true,'credits',it->'credits','cores',it->'cores','items',it)||r||jsonb_build_object('status',public.aiu_ad_status_r137());
end $$;
