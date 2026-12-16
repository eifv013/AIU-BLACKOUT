-- 2026-12-16 TEST 버그 수정: r130 트리거가 BEFORE UPDATE에서 save_data를 고쳐
-- 서버 함수가 돌려준 save_data와 실제 행이 달라짐 → 'Supply mission canonical result mismatch' 등
-- 해결: 저장(save_data)은 건드리지 않고, 쓴 크레딧은 별도 표에 AFTER 트리거로 누적
create table if not exists public.aiu_credits_spent_r131(
  user_id uuid primary key references auth.users(id) on delete cascade,
  spent bigint not null default 0 check (spent>=0),
  updated_at timestamptz not null default now()
);
alter table public.aiu_credits_spent_r131 enable row level security;
revoke all on public.aiu_credits_spent_r131 from anon, authenticated;

drop trigger if exists aiu_zz_credits_spent_r130 on public.player_saves;

create or replace function public.aiu_track_credits_spent_r131()
returns trigger language plpgsql security definer set search_path to '' as $$
declare a bigint; b bigint;
begin
  if current_user in ('authenticated','anon') then return null; end if;
  b := public.aiu_r130_num(OLD.save_data #> '{profile,credits}');
  a := public.aiu_r130_num(NEW.save_data #> '{profile,credits}');
  if a < b then
    insert into public.aiu_credits_spent_r131(user_id,spent)
      values (NEW.user_id, public.aiu_r130_num(OLD.save_data #> '{progression,creditsSpent}') + (b-a))
    on conflict (user_id) do update set spent=public.aiu_credits_spent_r131.spent+(b-a), updated_at=now();
  end if;
  return null;
end $$;
create trigger aiu_zz_credits_spent_r131 after update on public.player_saves
  for each row execute function public.aiu_track_credits_spent_r131();

create or replace function public.aiu_credits_spent_r131()
returns bigint language sql stable security definer set search_path to '' as $$
  select greatest(
    coalesce((select spent from public.aiu_credits_spent_r131 where user_id=auth.uid()),0),
    coalesce((select public.aiu_r130_num(save_data #> '{progression,creditsSpent}') from public.player_saves where user_id=auth.uid()),0))
$$;
revoke all on function public.aiu_credits_spent_r131() from public, anon;
grant execute on function public.aiu_credits_spent_r131() to authenticated;

do $$ declare d text; begin
  d := pg_get_functiondef('public.aiu_recruit_mission_r130(text,jsonb)'::regprocedure);
  if strpos(d,'have:=public.aiu_r130_num(g->''creditsSpent'');')=0 then raise exception 'ironside line missing'; end if;
  execute replace(d,'have:=public.aiu_r130_num(g->''creditsSpent'');',
    'have:=greatest(public.aiu_r130_num(g->''creditsSpent''),coalesce((select spent from public.aiu_credits_spent_r131 where user_id=auth.uid()),0));');
end $$;
