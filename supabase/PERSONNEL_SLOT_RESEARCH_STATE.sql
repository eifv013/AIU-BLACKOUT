create table public.aiu_personnel_slot_research (
 user_id uuid primary key references auth.users(id) on delete cascade,
 target_slot integer not null check(target_slot between 3 and 5),
 started_at timestamptz not null default now(),
 completes_at timestamptz not null,
 check(completes_at > started_at)
);
alter table public.aiu_personnel_slot_research enable row level security;
revoke all on public.aiu_personnel_slot_research from public, anon, authenticated;
