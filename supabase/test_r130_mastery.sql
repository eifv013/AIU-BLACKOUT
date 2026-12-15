-- AIU TEST only, R130. Preserve existing receipts and XP.
set local lock_timeout='4s';
alter table public.aiu_mastery_claim_requests drop constraint aiu_mastery_claim_requests_check, add constraint aiu_mastery_claim_requests_check check ((claim_mode='all' and agent_id is null and milestone is null) or (claim_mode='single' and agent_id is not null and milestone between 5 and 100 and milestone is not null and milestone%5=0));
alter table public.aiu_mastery_reward_policy drop constraint aiu_mastery_reward_policy_milestone_check, add constraint aiu_mastery_reward_policy_milestone_check check (milestone between 5 and 100 and milestone%5=0),drop constraint aiu_mastery_reward_policy_required_xp_check,add constraint aiu_mastery_reward_policy_required_xp_check check(required_xp between 1 and 594000);
alter table public.aiu_mastery_reward_receipts drop constraint aiu_mastery_reward_receipts_mastery_xp_check,add constraint aiu_mastery_reward_receipts_mastery_xp_check check(mastery_xp between 0 and 594000);
update public.aiu_mastery_reward_policy set enabled=false where milestone in (25,35,40,45);
insert into public.aiu_mastery_reward_policy(milestone,required_xp,credits,cores,prisms,codex_hp,codex_damage,mastery_title,enabled,policy_version)
select n,(n-1)*(1500+45*n),0,0,p,0,0,true,true,2 from (values(5,3),(10,5),(15,10),(20,12),(30,15),(50,20),(75,30),(100,40)) m(n,p)
on conflict(milestone) do update set required_xp=excluded.required_xp,credits=0,cores=0,prisms=excluded.prisms,codex_hp=0,codex_damage=0,mastery_title=true,enabled=true,policy_version=2;
do $patch$
declare f record; d text; cnt int:=0;
begin
for f in select proname,pg_get_functiondef(oid) src from pg_proc where pronamespace='public'::regnamespace and proname in ('aiu_claim_mastery_rewards','aiu_calculate_honor_metrics','aiu_growth_r127','aiu_sync_combat_growth','aiu_apply_basic_test_action','aiu_apply_test_action','aiu_development_action','aiu_personnel_slot_action') loop
d:=f.src;
if f.proname='aiu_development_action' then
 d:=replace(replace(d,'array[2500,10000,26000,54000,100000]','array[17550,45600,82650,128700,183750]'),'array[800,2500,10000,26000,54000]','array[6900,17550,45600,82650,128700]');
elsif f.proname='aiu_personnel_slot_action' then
 d:=replace(d,'array[2500,10000,26000]','array[17550,45600,82650]');
else
 d:=regexp_replace(d,'\m100000\M','594000','g');
 d:=replace(d,'p_milestone NOT BETWEEN 5 AND 50','p_milestone NOT BETWEEN 5 AND 100');
end if;
if d=f.src then raise exception 'Unexpected definition %', f.proname;end if;
execute d;cnt:=cnt+1;
end loop;
if cnt<>8 or (select sum(prisms) from public.aiu_mastery_reward_policy where enabled)<>135 then raise exception 'Policy mismatch';end if;
end $patch$;