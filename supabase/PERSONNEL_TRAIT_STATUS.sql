create or replace function public.aiu_personnel_trait_status()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
if u is null then raise exception 'Authentication required'; end if;
return jsonb_build_object(
'levels',coalesce((select jsonb_agg(jsonb_build_object('agent_id',agent_id,'trait_id',trait_id,'level',level) order by agent_id,trait_id) from public.aiu_personnel_trait_levels where user_id=u),'[]'::jsonb),
'research',coalesce((select jsonb_agg(jsonb_build_object('agent_id',agent_id,'trait_id',trait_id,'target_level',target_level,'started_at',started_at,'completes_at',completes_at) order by agent_id,trait_id) from public.aiu_personnel_trait_research where user_id=u),'[]'::jsonb),
'server_time',now());
end $$;
revoke all on function public.aiu_personnel_trait_status() from public,anon,authenticated;
grant execute on function public.aiu_personnel_trait_status() to authenticated;