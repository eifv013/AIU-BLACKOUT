do $patch$
declare f text; a text; b text;
begin
f:=pg_get_functiondef('public.aiu_personnel_trait_upgrade(bigint,text,text,text)'::regprocedure);
a:='j.completes_at>t';
b:='coalesce(public.aiu_personnel_boost_finish(j.completes_at,j.boost_updated,j.boost_until,t,j.boost_rate),j.completes_at)>t';
if strpos(f,a)=0 then raise exception 'Missing claim anchor'; end if;
execute replace(f,a,b);
f:=pg_get_functiondef('public.aiu_personnel_trait_status()'::regprocedure);
a:='''completes_at'',completes_at';
b:='''completes_at'',coalesce(public.aiu_personnel_boost_finish(completes_at,boost_updated,boost_until,now(),boost_rate),completes_at),''boost_rate'',case when boost_until>now() then boost_rate else 1 end,''boost_until'',boost_until';
if strpos(f,a)=0 then raise exception 'Missing status anchor'; end if;
execute replace(f,a,b);
end $patch$;