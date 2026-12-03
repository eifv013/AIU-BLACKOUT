do $patch$
declare r regprocedure; f text; a text; b text;
begin
foreach r in array array['public.aiu_development_action(bigint,text,text,text,text,text)'::regprocedure,'public.aiu_research_pilot_action(text,text,integer,integer)'::regprocedure,'public.aiu_research_live_preview_action(text,text,integer,integer)'::regprocedure] loop
f:=pg_get_functiondef(r);
a:=case when r::text like 'aiu_development_action%' then 'when 2 then 10 when 3 then 25 else 60 end' else 'when 2 then 10 when 3 then 25 when 5 then 60 else null end' end;
b:=replace(replace(replace(a,'then 10','then 20'),'then 25','then 50'),'60','100');
if strpos(f,a)=0 then raise exception 'Missing price anchor %',r; end if;
execute replace(f,a,b);
end loop;
end $patch$;