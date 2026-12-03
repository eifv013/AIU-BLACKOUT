create table public.aiu_personnel_trait_research (
 user_id uuid not null references auth.users(id) on delete cascade,
 agent_id text not null check(length(agent_id) between 1 and 80),
 trait_id text not null check(trait_id ~ '^[0-2]-[0-4]$'),
 target_level smallint not null check(target_level between 1 and 3),
 started_at timestamptz not null,
 completes_at timestamptz not null check(completes_at>started_at),
 primary key(user_id,agent_id,trait_id)
);
alter table public.aiu_personnel_trait_research enable row level security;
revoke all on public.aiu_personnel_trait_research from public,anon,authenticated;