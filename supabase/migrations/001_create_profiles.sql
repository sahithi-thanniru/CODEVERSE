-- ============================================================================
-- CODEVERSE Milestone 3: User Profiles & Row Level Security
-- Run this SQL in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Create profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  username text unique,
  avatar text not null default 'cyber-knight',
  preferred_languages text[] not null default '{}',
  experience_level text not null default 'Beginner'
    check (experience_level in ('Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert')),
  xp integer not null default 0 check (xp >= 0),
  coins integer not null default 0 check (coins >= 0),
  stars integer not null default 0 check (stars >= 0),
  current_level integer not null default 1 check (current_level >= 1),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_username_format check (
    username is null or username ~ '^[a-zA-Z0-9_]{3,24}$'
  )
);

-- Case-insensitive uniqueness index for usernames
create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username))
  where username is not null;

-- 2. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Users can only read their own profile
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Users can only insert their own profile
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

-- Users can only update their own profile
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 3. Auto-update updated_at timestamp on profile changes
create or replace function public.handle_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists on_profiles_updated on public.profiles;
create trigger on_profiles_updated
  before update on public.profiles
  for each row
  execute function public.handle_profiles_updated_at();

-- 4. Automatically create a profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_full_name text;
  raw_username text;
  safe_username text;
begin
  raw_full_name := coalesce(trim(new.raw_user_meta_data ->> 'full_name'), '');
  raw_username := nullif(trim(new.raw_user_meta_data ->> 'username'), '');

  if raw_username is not null
     and raw_username ~ '^[a-zA-Z0-9_]{3,24}$'
     and not exists (
       select 1 from public.profiles where lower(username) = lower(raw_username)
     ) then
    safe_username := raw_username;
  else
    safe_username := null;
  end if;

  insert into public.profiles (id, full_name, username)
  values (new.id, raw_full_name, safe_username)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 5. Privacy-preserving username availability check (returns boolean only)
create or replace function public.check_username_available(target_username text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized text;
begin
  normalized := trim(coalesce(target_username, ''));

  if normalized !~ '^[a-zA-Z0-9_]{3,24}$' then
    return false;
  end if;

  return not exists (
    select 1
    from public.profiles
    where lower(username) = lower(normalized)
      and (auth.uid() is null or id <> auth.uid())
  );
end;
$$;

grant execute on function public.check_username_available(text) to anon, authenticated;
