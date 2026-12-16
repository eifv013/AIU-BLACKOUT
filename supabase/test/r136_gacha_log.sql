-- 2026-12-17 r136: 각인 내역(최근 300개 보관, 화면은 최근 100개)
create table if not exists public.aiu_module_gacha_log(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  m text not null, g smallint not null, auto boolean not null default false);
create index if not exists aiu_module_gacha_log_user on public.aiu_module_gacha_log(user_id,id desc);
alter table public.aiu_module_gacha_log enable row level security;
revoke all on public.aiu_module_gacha_log from anon,authenticated;

create or replace function public.aiu_module_gacha_log_r136()
returns jsonb language sql stable security definer set search_path to '' as $$
select coalesce(jsonb_agg(jsonb_build_object('t',(extract(epoch from at)*1000)::bigint,'m',m,'g',g,'auto',auto) order by id desc),'[]'::jsonb)
from (select * from public.aiu_module_gacha_log where user_id=auth.uid() order by id desc limit 100) q $$;
revoke all on function public.aiu_module_gacha_log_r136() from public,anon;
grant execute on function public.aiu_module_gacha_log_r136() to authenticated;

do $do$ declare d text; begin
 d:=pg_get_functiondef('public.aiu_module_v2_gacha(int,bigint,bigint)'::regprocedure);
 if position('aiu_module_gacha_log' in d)=0 then
  d:=replace(d,'rem_got:=rem_got+(array[1,2,5,15,40])[g+1];','rem_got:=rem_got+(array[1,2,5,15,40])[g+1]; insert into public.aiu_module_gacha_log(user_id,m,g,auto) values(uid,m,g,a.auto_dismantle and g=0);');
  d:=replace(d,'perform public.aiu_module_v2_bump(gained);','perform public.aiu_module_v2_bump(gained); delete from public.aiu_module_gacha_log where user_id=uid and id<=(select id from public.aiu_module_gacha_log where user_id=uid order by id desc offset 300 limit 1);');
  if position('aiu_module_gacha_log' in d)=0 then raise exception 'patch failed'; end if;
  execute d;
 end if; end $do$;
