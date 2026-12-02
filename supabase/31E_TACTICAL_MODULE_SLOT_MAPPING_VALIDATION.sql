-- Requires updated 31A and 31C. Run only in TEST. All fixtures rolled back.
begin;
do $t$
declare u uuid:=gen_random_uuid(); s jsonb; expected jsonb;
begin
 insert into auth.users(id,aud,role,email) values(u,'authenticated','authenticated','slot-test-'||u||'@invalid.test');
 insert into public.player_saves(user_id,save_data,game_version) values(u,'{"profile":{"credits":1000},"progression":{"owned":["nightfall"]}}','3.4.3.1');
 perform set_config('request.jwt.claim.sub',u::text,true);
 execute 'set local role authenticated';
 s:=public.aiu_tactical_module_status();
 if s->'equipped_slots' is distinct from '{"1":"fire","2":"health","3":"magnet"}'::jsonb then raise exception 'initial mapping'; end if;
 s:=public.aiu_tactical_module_equip('fire',2,0);
 expected:='{"2":"fire","3":"magnet"}';
 if s->'equipped_slots' is distinct from expected then raise exception 'replacement mapping'; end if;
 if s->'equipped' is distinct from '["fire","magnet"]'::jsonb then raise exception 'legacy array'; end if;
 s:=public.aiu_tactical_module_status();
 if s->'equipped_slots' is distinct from expected then raise exception 'persisted mapping'; end if;
 s:=public.aiu_tactical_module_equip(null,2,1);
 if s->'equipped_slots' is distinct from '{"3":"magnet"}'::jsonb then raise exception 'unequip mapping'; end if;
 s:=public.aiu_tactical_module_equip(null,3,2);
 if s->'equipped_slots' is distinct from '{}'::jsonb or s->'equipped' is distinct from '[]'::jsonb then raise exception 'empty mapping'; end if;
 s:=public.aiu_tactical_module_equip(null,1,3);
 if s->>'revision' is distinct from '3' or s->'equipped_slots' is distinct from '{}'::jsonb then raise exception 'empty slot no-op'; end if;
 s:=public.aiu_tactical_module_equip('health',3,3);
 if s->'equipped_slots' is distinct from '{"3":"health"}'::jsonb or s->>'revision' is distinct from '4' then raise exception 'sparse re-equip'; end if;
 execute 'reset role';
end $t$;
select 8 as total,8 as passed;
rollback;
