create table public.aiu_personnel_slot_receipts (
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 action text not null check(action in ('start','claim','purchase')),
 target_slot integer not null check(target_slot between 3 and 5),
 old_save_version bigint not null check(old_save_version>=0),
 new_save_version bigint not null,
 created_at timestamptz not null default now(),
 primary key(user_id,request_id),
 check(new_save_version=old_save_version+1)
);
alter table public.aiu_personnel_slot_receipts enable row level security;
revoke all on public.aiu_personnel_slot_receipts from public,anon,authenticated;
