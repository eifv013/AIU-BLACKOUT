create or replace function public.aiu_tactical_module_equip(p_module text,p_slot integer,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); a public.aiu_tactical_module_accounts%rowtype;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 perform public.aiu_tactical_module_status();
 select * into a from public.aiu_tactical_module_accounts where user_id=uid for update;
 if p_revision is distinct from a.revision then raise exception 'Module revision conflict'; end if;
 if p_slot is null or p_slot<1 or p_slot>a.slot_count then raise exception 'Invalid module slot'; end if;
 if p_module is not null and not exists(select 1 from public.aiu_tactical_module_inventory where user_id=uid and module_id=p_module) then raise exception 'Module not owned'; end if;
 if p_module is not null and exists(select 1 from public.aiu_tactical_module_inventory where user_id=uid and module_id=p_module and equipped_slot=p_slot) then return public.aiu_tactical_module_status(); end if;
 if p_module is null and not exists(select 1 from public.aiu_tactical_module_inventory where user_id=uid and equipped_slot=p_slot) then return public.aiu_tactical_module_status(); end if;
 update public.aiu_tactical_module_inventory set equipped_slot=null where user_id=uid and (equipped_slot=p_slot or module_id=p_module);
 if p_module is not null then update public.aiu_tactical_module_inventory set equipped_slot=p_slot where user_id=uid and module_id=p_module; end if;
 update public.aiu_tactical_module_accounts set revision=revision+1 where user_id=uid;
 return public.aiu_tactical_module_status();
end $$;
revoke all on function public.aiu_tactical_module_equip(text,integer,bigint) from public,anon,authenticated;
grant execute on function public.aiu_tactical_module_equip(text,integer,bigint) to authenticated;
