do $migration$
declare f text;
begin
select pg_get_functiondef('public.aiu_equip_personnel_trait(uuid,text,text,boolean,bigint)'::regprocedure) into f;
if (length(f)-length(replace(f,'jsonb_array_length(equipped) >= 5','')))/length('jsonb_array_length(equipped) >= 5') <> 1 then raise exception 'Unexpected equipment function anchor'; end if;
execute replace(f,'jsonb_array_length(equipped) >= 5','jsonb_array_length(equipped) >= coalesce((select c.capacity from public.aiu_personnel_slot_capacity c where c.user_id = u),2)');
end
$migration$;
