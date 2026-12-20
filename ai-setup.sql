-- Run once in Supabase: SQL Editor -> New query -> Run

create table public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  month text not null,
  kind text not null,
  count int not null default 0,
  primary key (user_id, month, kind)
);
alter table public.ai_usage enable row level security;

create table public.premium_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.premium_users enable row level security;

-- No policies on purpose: only the Edge Function (service role) can read or write these tables.
-- To make someone premium later, insert their user id into premium_users.
