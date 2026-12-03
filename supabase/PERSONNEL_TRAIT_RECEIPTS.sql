create table public.aiu_personnel_trait_receipts (
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 action text not null check(action in ('start','claim')),
 agent_id text not null check(length(agent_id) between 1 and 80),
 trait_id text not null check(trait_id ~ '^[0-2]-[0-4]$'),
 old_version bigint not null check(old_version>=0),
 new_version bigint not null check(new_version=old_version+1),
 level smallint not null check(level between 0 and 3),
 created_at timestamptz not null default now(),
 primary key(user_id,request_id)
);
alter table public.aiu_personnel_trait_receipts enable row level security;
revoke all on public.aiu_personnel_trait_receipts from public,anon,authenticated;
create function public.aiu_personnel_trait_upgrade(p_request uuid,p_version bigint,p_action text,p_agent text,p_trait text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.player_saves%rowtype; r public.aiu_personnel_trait_receipts%rowtype; result jsonb;
begin
if u is null or p_request is null or p_version is null or p_version<0 then raise exception 'Invalid request'; end if;
perform public.aiu_require_combat_idle(u);
perform public.aiu_require_live_content('development');
select * into strict s from public.player_saves where user_id=u for update;
select * into r from public.aiu_personnel_trait_receipts where user_id=u and request_id=p_request;
if found then
if r.action is distinct from p_action or r.agent_id is distinct from p_agent or r.trait_id is distinct from p_trait or r.old_version is distinct from p_version then raise exception 'Request mismatch'; end if;
return jsonb_build_object('save_data',s.save_data,'save_version',s.save_version,'level',r.level,'duplicate',true);
end if;
result:=public.aiu_personnel_trait_upgrade(p_version,p_action,p_agent,p_trait);
insert into public.aiu_personnel_trait_receipts(user_id,request_id,action,agent_id,trait_id,old_version,new_version,level) values(u,p_request,p_action,p_agent,p_trait,p_version,(result->>'save_version')::bigint,(result->>'level')::smallint);
return result||jsonb_build_object('duplicate',false);
end $$;
revoke all on function public.aiu_personnel_trait_upgrade(uuid,bigint,text,text,text) from public,anon,authenticated;