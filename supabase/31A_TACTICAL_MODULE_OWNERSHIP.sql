-- PHASE 01: isolated server-owned module inventory; no wallet or combat mutation.
begin;
create table if not exists public.aiu_tactical_module_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 slot_count integer not null default 3 check(slot_count between 3 and 8),
 revision bigint not null default 0 check(revision>=0)
);
create table if not exists public.aiu_tactical_module_inventory (
 user_id uuid not null references public.aiu_tactical_module_accounts(user_id) on delete cascade,
 module_id text not null check(module_id in ('fire','crit','critpower','pierce','health','armor','heal','barrier','cool','range','duration','velocity','speed','magnet','evade','slowres','xp','credit','core','mastery','boss','elite','shield','artifact')),
 level integer not null default 1 check(level between 1 and 10),
 equipped_slot integer check(equipped_slot between 1 and 8),
 primary key(user_id,module_id),
 unique(user_id,equipped_slot)
);
alter table public.aiu_tactical_module_accounts enable row level security;
alter table public.aiu_tactical_module_inventory enable row level security;
revoke all on public.aiu_tactical_module_accounts,public.aiu_tactical_module_inventory from public,anon,authenticated;
create or replace function public.aiu_tactical_module_status()
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); created uuid; result jsonb;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.player_saves where user_id=uid) then raise exception 'Player save required'; end if;
 insert into public.aiu_tactical_module_accounts(user_id) values(uid)
 on conflict(user_id) do nothing returning user_id into created;
 if created is not null then
 insert into public.aiu_tactical_module_inventory(user_id,module_id,equipped_slot)
 values(uid,'fire',1),(uid,'health',2),(uid,'magnet',3);
 end if;
 select jsonb_build_object('slots',a.slot_count,'revision',a.revision,
 'owned',coalesce((select jsonb_agg(i.module_id order by i.module_id) from public.aiu_tactical_module_inventory i where i.user_id=uid),'[]'::jsonb),
 'equipped',coalesce((select jsonb_agg(i.module_id order by i.equipped_slot) from public.aiu_tactical_module_inventory i where i.user_id=uid and i.equipped_slot is not null),'[]'::jsonb),
 'levels',coalesce((select jsonb_object_agg(i.module_id,i.level) from public.aiu_tactical_module_inventory i where i.user_id=uid),'{}'::jsonb),
 'equipped_slots',coalesce((select jsonb_object_agg(i.equipped_slot::text,i.module_id) from public.aiu_tactical_module_inventory i where i.user_id=uid and i.equipped_slot is not null),'{}'::jsonb))
 into result from public.aiu_tactical_module_accounts a where a.user_id=uid;
 return result;
end $$;
revoke all on function public.aiu_tactical_module_status() from public,anon,authenticated;
grant execute on function public.aiu_tactical_module_status() to authenticated;
commit;
-- Structural checks only; runtime and concurrent transaction tests required before activation.
select to_regclass('public.aiu_tactical_module_accounts') is not null as accounts_created,
to_regclass('public.aiu_tactical_module_inventory') is not null as inventory_created,
not has_table_privilege('authenticated','public.aiu_tactical_module_inventory','INSERT') as direct_insert_blocked,
not has_table_privilege('authenticated','public.aiu_tactical_module_inventory','UPDATE') as direct_update_blocked,
not has_function_privilege('anon','public.aiu_tactical_module_status()','EXECUTE') as anonymous_rpc_blocked;
