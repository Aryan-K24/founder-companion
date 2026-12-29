-- Founder Companion / Foundry Cloud Database Schema (Supabase PostgreSQL)
-- Run this SQL once in your Supabase Dashboard -> SQL Editor.

create table if not exists public.ideas (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_idea_id text,
  track text not null default 'idea' check (track in ('idea', 'vision')),
  title text not null,
  pitch text not null,
  target_customer text not null,
  current_workaround text not null default '',
  monetization text not null default '',
  problem_statement text,
  why_now text,
  status text not null default 'under_review' check (status in ('under_review', 'active_pursuit', 'killed')),
  report jsonb,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ideas_user_id_updated_idx
  on public.ideas (user_id, updated_at desc);

-- Grant schema and table access (RLS policies below still enforce ownership/public flags)
grant usage on schema public to anon, authenticated;
grant select on public.ideas to anon;
grant all on public.ideas to authenticated;

-- Enable Row Level Security (RLS)
alter table public.ideas enable row level security;

-- Policy: Users can view their own ideas, or anyone can view explicitly shared (is_public = true) reports
drop policy if exists "Users can view own or public ideas" on public.ideas;
create policy "Users can view own or public ideas"
  on public.ideas
  for select
  using (auth.uid() = user_id or is_public = true);

-- Policy: Authenticated users can insert their own ideas
drop policy if exists "Users can insert own ideas" on public.ideas;
create policy "Users can insert own ideas"
  on public.ideas
  for insert
  with check (auth.uid() = user_id);

-- Policy: Authenticated users can update their own ideas
drop policy if exists "Users can update own ideas" on public.ideas;
create policy "Users can update own ideas"
  on public.ideas
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Policy: Authenticated users can delete their own ideas
drop policy if exists "Users can delete own ideas" on public.ideas;
create policy "Users can delete own ideas"
  on public.ideas
  for delete
  using (auth.uid() = user_id);
