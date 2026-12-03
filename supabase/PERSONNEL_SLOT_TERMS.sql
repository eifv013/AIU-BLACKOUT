create or replace function public.aiu_personnel_slot_terms(p_slot integer)
returns jsonb language sql immutable strict security invoker set search_path = '' as $$
select case when p_slot between 3 and 5 then jsonb_build_object(
'minutes',(array[360,1440,2880])[p_slot-2],
'credits',(array[3000,8000,15000])[p_slot-2],
'tacticalData',(array[5,12,25])[p_slot-2],
'mastery',(array[10,20,30])[p_slot-2],
'prisms',(array[200,400,800])[p_slot-2]) end
$$;
revoke all on function public.aiu_personnel_slot_terms(integer) from public, anon, authenticated;
