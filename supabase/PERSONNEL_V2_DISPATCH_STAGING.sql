create or replace function public.aiu_personnel_development_dispatch(p_version bigint,p_action text,p_kind text,p_agent text,p_id text,p_method text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
perform public.aiu_require_v2_request_context('development');
if p_kind is distinct from 'trait_upgrade' then raise exception 'Invalid personnel development kind'; end if;
if p_action in ('start','claim') then
if coalesce(p_method,'')<>'' then raise exception 'Invalid method'; end if;
return public.aiu_personnel_trait_upgrade(p_version,p_action,p_agent,p_id);
elsif p_action='accelerate' then
if p_method in ('b2','b3','b5') then
return public.aiu_personnel_trait_boost(p_version,p_agent,p_id,substring(p_method from 2)::integer);
end if;
return public.aiu_personnel_trait_accelerate(p_version,p_agent,p_id,p_method);
end if;
raise exception 'Invalid personnel development action';
end $$;
revoke all on function public.aiu_personnel_development_dispatch(bigint,text,text,text,text,text) from public,anon,authenticated;
do $patch$
declare sig text; f text; a text:='perform public.aiu_require_combat_idle(u);';
begin
foreach sig in array array['public.aiu_personnel_trait_upgrade(bigint,text,text,text)','public.aiu_personnel_trait_boost(bigint,text,text,integer)','public.aiu_personnel_trait_accelerate(bigint,text,text,text)'] loop
f:=pg_get_functiondef(sig::regprocedure);
if strpos(f,a)=0 then raise exception 'Missing guard anchor: %',sig; end if;
if strpos(f,'aiu_require_v2_request_context')=0 then execute replace(f,a,a||chr(10)||'perform public.aiu_require_v2_request_context(''development'');'); end if;
end loop;
end $patch$;