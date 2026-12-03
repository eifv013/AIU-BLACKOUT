create table public.aiu_personnel_slot_capacity (
 user_id uuid primary key references auth.users(id) on delete cascade,
 capacity integer not null default 2 check (capacity between 2 and 5)
);
alter table public.aiu_personnel_slot_capacity enable row level security;
revoke all on public.aiu_personnel_slot_capacity from public, anon, authenticated;
insert into public.aiu_personnel_slot_capacity(user_id,capacity)
select s.user_id, greatest(2,least(5,max(case when jsonb_typeof(t.value->'equipped')='array' then jsonb_array_length(t.value->'equipped') else 0 end)))
from public.player_saves s cross join lateral jsonb_each(case when jsonb_typeof(s.save_data->'progression'->'personnelTrees')='object' then s.save_data->'progression'->'personnelTrees' else '{}'::jsonb end) t
group by s.user_id having max(case when jsonb_typeof(t.value->'equipped')='array' then jsonb_array_length(t.value->'equipped') else 0 end)>2;
