create table if not exists public.aiu_personnel_trait_levels (
 user_id uuid not null references auth.users(id) on delete cascade,
 agent_id text not null check (length(agent_id) between 1 and 80),
 trait_id text not null check (trait_id ~ '^[0-2]-[0-4]$'),
 level smallint not null check (level between 1 and 3),
 primary key(user_id,agent_id,trait_id)
);
alter table public.aiu_personnel_trait_levels enable row level security;
revoke all on public.aiu_personnel_trait_levels from public,anon,authenticated;