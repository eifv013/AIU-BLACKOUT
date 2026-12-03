create or replace function public.aiu_personnel_boost_finish(p_finish timestamptz,p_updated timestamptz,p_until timestamptz,p_now timestamptz,p_rate integer)
returns timestamptz language sql immutable strict set search_path='' as $$
select p_finish - greatest(interval '0',least(p_now,p_until)-p_updated)* (case when p_rate in (2,3,5) then p_rate-1 else 0 end)
$$;
revoke all on function public.aiu_personnel_boost_finish(timestamptz,timestamptz,timestamptz,timestamptz,integer) from public,anon,authenticated;