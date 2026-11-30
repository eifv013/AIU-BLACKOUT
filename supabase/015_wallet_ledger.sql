-- v4.0.1: append-only wallet change audit; does not establish authoritative balances.
begin;
create table if not exists public.aiu_wallet_ledger (
 entry_id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 recorded_at timestamptz not null default clock_timestamp(),
 source text not null default 'save_update' check(source='save_update'),
 old_version bigint,
 new_version bigint,
 before_wallet jsonb not null,
 after_wallet jsonb not null,
 delta jsonb not null
);
create index if not exists aiu_wallet_ledger_user_recent on public.aiu_wallet_ledger(user_id,entry_id desc);
alter table public.aiu_wallet_ledger enable row level security;
revoke all on public.aiu_wallet_ledger from public,anon,authenticated;
create or replace function public.aiu_wallet_snapshot(d jsonb)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('credits',coalesce(d->'profile'->'credits','0'::jsonb),'cores',coalesce(d->'progression'->'cores','0'::jsonb),'prisms',coalesce(d->'progression'->'prisms','0'::jsonb),'alloy',coalesce(d->'progression'->'alloy','0'::jsonb),'tacticalData',coalesce(d->'progression'->'tacticalData','0'::jsonb),'residualCore',coalesce(d->'progression'->'residualCore','0'::jsonb))
$$;
create or replace function public.aiu_wallet_audit_write()
returns trigger language plpgsql security definer set search_path='' as $$
declare b jsonb; a jsonb; d jsonb:='{}'; k text; x numeric; y numeric; source_name text;
begin
 b:=public.aiu_wallet_snapshot(old.save_data);a:=public.aiu_wallet_snapshot(new.save_data);
 if b=a then return new; end if;
 -- PostgREST role is the caller's session role, not proof of RPC provenance.
 source_name:='save_update';
 for k in select jsonb_object_keys(a) loop
   if jsonb_typeof(a->k) is distinct from 'number' then raise exception 'Invalid wallet: %',k; end if;
   x:=(a->>k)::numeric;
   if x<0 or x<>trunc(x) or x>9007199254740991 then raise exception 'Invalid wallet: %',k; end if;
   y:=case when jsonb_typeof(b->k)='number' then (b->>k)::numeric else 0 end;
   d:=d||jsonb_build_object(k,x-y);
 end loop;
 insert into public.aiu_wallet_ledger(user_id,source,old_version,new_version,before_wallet,after_wallet,delta)
 values(new.user_id,source_name,old.save_version,new.save_version,b,a,d);
 return new;
end $$;
drop trigger if exists aiu_wallet_audit on public.player_saves;
create trigger aiu_wallet_audit after update on public.player_saves for each row execute function public.aiu_wallet_audit_write();
create or replace function public.aiu_wallet_history()
returns jsonb language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(t) order by t.entry_id desc),'[]'::jsonb) from
 (select entry_id,recorded_at,delta,after_wallet from public.aiu_wallet_ledger where user_id=auth.uid() order by entry_id desc limit 30) t
$$;
revoke all on function public.aiu_wallet_snapshot(jsonb),public.aiu_wallet_audit_write(),public.aiu_wallet_history() from public,anon,authenticated;
grant execute on function public.aiu_wallet_history() to authenticated;
commit;
select to_regclass('public.aiu_wallet_ledger') is not null as ledger_created,
exists(select 1 from pg_trigger where tgrelid='public.player_saves'::regclass and tgname='aiu_wallet_audit' and not tgisinternal) as trigger_created,
not has_table_privilege('authenticated','public.aiu_wallet_ledger','INSERT') as direct_insert_blocked;
