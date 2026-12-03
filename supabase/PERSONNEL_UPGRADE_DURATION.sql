-- Personnel research duration in minutes. Level 0 = initial unlock.
create or replace function public.aiu_personnel_upgrade_duration(p_tier integer,p_level integer)
returns integer language sql immutable strict security invoker set search_path = '' as $$
select case when p_tier between 1 and 5 and p_level between 0 and 3 then
(array[15,60,360,1440,2880])[p_tier] * (array[1,2,4,8])[p_level+1] end
$$;
revoke all on function public.aiu_personnel_upgrade_duration(integer,integer) from public, anon, authenticated;
