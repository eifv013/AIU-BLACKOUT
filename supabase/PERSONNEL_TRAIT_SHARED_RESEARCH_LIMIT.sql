do $patch$
declare f text; a text; b text;
begin
f:=pg_get_functiondef('public.aiu_personnel_trait_upgrade(bigint,text,text,text)'::regprocedure);
a:='if j.user_id is not null then raise exception ''Research already active''; end if;';
b:=a||' if (select count(*) from public.aiu_personnel_trait_research where user_id=u)+(select count(*) from jsonb_array_elements(coalesce(g->''development''->''jobs'',''[]''::jsonb)) x where x->>''kind''=''trait'') >= greatest(1,least(3,coalesce((g->''development''->''slots''->>''trait'')::int,1))) then raise exception ''No free trait research slot''; end if;';
if strpos(f,a)=0 or strpos(f,'No free trait research slot')>0 then raise exception 'Unexpected upgrade definition'; end if;
execute replace(f,a,b);
f:=pg_get_functiondef('public.aiu_development_action(bigint,text,text,text,text,text)'::regprocedure);
a:='if j is not null or (select count(*) from jsonb_array_elements(jobs) x where x->>''kind''=p_kind)>=slot_count then';
b:='if j is not null or (select count(*) from jsonb_array_elements(jobs) x where x->>''kind''=p_kind)+(case when p_kind=''trait'' then (select count(*) from public.aiu_personnel_trait_research where user_id=u) else 0 end)>=slot_count then';
if strpos(f,a)=0 then raise exception 'Unexpected development definition'; end if;
execute replace(f,a,b);
end $patch$;