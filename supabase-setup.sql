-- ================================================================
-- PaperKeep — Supabase SQL Setup
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ================================================================

-- PROFILES: one row per user (gamification + identity)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  avatar_url text,
  xp int not null default 0,
  streak_count int not null default 0,
  streak_last date,
  created_at timestamptz default now()
);

-- ── Migration: add display_name / avatar_url to an existing profiles table ──
-- Run these two lines if the table already exists (skip on a fresh setup):
-- alter table profiles add column if not exists display_name text;
-- alter table profiles add column if not exists avatar_url text;

-- NOTES
create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  type text not null default 'text',         -- text | checklist | table | chart
  title text,
  body text,
  category text not null default 'misc',     -- hobby | work-ideas | work-tasks | lifestyle | misc
  items jsonb,                               -- [{text, done}]
  "table" jsonb,                             -- {headers:[], rows:[[]]}
  chart jsonb,                               -- {title, data:[{label, value}]}
  image_url text,
  tint text,
  sticker text,
  rotate numeric default 0,
  pinned boolean default false,
  created_at timestamptz default now()
);

-- TASKS
create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  text text not null,
  done boolean default false,
  day date not null default current_date,
  created_at timestamptz default now()
);

-- Indexes
create index notes_user_idx on notes(user_id, created_at desc);
create index tasks_user_day_idx on tasks(user_id, day);

-- ── Row Level Security ────────────────────────────────────────────
alter table profiles enable row level security;
alter table notes    enable row level security;
alter table tasks    enable row level security;

create policy "own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own notes" on notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own tasks" on tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Auto-create profile on sign-up ───────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Storage: note-images bucket policies ─────────────────────────
-- First create the bucket in Supabase Dashboard → Storage:
--   Name: note-images  |  Public: OFF
-- Then run these policies:

create policy "own images upload" on storage.objects
  for insert with check (
    bucket_id = 'note-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "own images read" on storage.objects
  for select using (
    bucket_id = 'note-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
