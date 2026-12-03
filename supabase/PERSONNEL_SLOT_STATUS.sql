create or replace function public.aiu_personnel_slot_status()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); c integer; j jsonb;
begin
if u is null then raise exception 'Authentication required'; end if;
select capacity into c from public.aiu_personnel_slot_capacity where user_id=u;
select jsonb_build_object('target_slot',target_slot,'started_at',started_at,'completes_at',completes_at) into j from public.aiu_personnel_slot_research where user_id=u;
return jsonb_build_object('capacity',coalesce(c,2),'research',j,'next_terms',public.aiu_personnel_slot_terms(coalesce(c,2)+1),'server_time',now());
end $$;
revoke all on function public.aiu_personnel_slot_status() from public,anon,authenticated;
grant execute on function public.aiu_personnel_slot_status() to authenticated;
