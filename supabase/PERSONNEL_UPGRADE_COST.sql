create or replace function public.aiu_personnel_upgrade_cost(p_tier integer,p_level integer)
returns jsonb language sql immutable strict security invoker set search_path = '' as $$
select case when p_tier between 1 and 5 and p_level between 0 and 3 then
jsonb_build_object('credits',(array[500,1200,2500,4500,8000])[p_tier]*(array[2,3,5,8])[p_level+1]/2,'tacticalData',(array[1,3,6,12,20])[p_tier]*(array[1,2,3,5])[p_level+1]) end
$$;
revoke all on function public.aiu_personnel_upgrade_cost(integer,integer) from public, anon, authenticated;
