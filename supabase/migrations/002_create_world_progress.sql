-- ============================================================================
-- CODEVERSE Milestone 4 (Hardened): World Progress, Reward Guards & Secure RPC
-- Run this complete SQL script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Create world_progress table
create table if not exists public.world_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  world_slug text not null
    check (world_slug in ('python', 'java', 'c', 'web-development', 'dsa')),
  level_number integer not null check (level_number between 1 and 10),
  stars_earned integer not null default 3 check (stars_earned between 1 and 3),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  boss_defeated boolean not null default true,
  completed_at timestamptz not null default timezone('utc', now()),
  unique (user_id, world_slug, level_number)
);

create index if not exists world_progress_user_world_idx
  on public.world_progress (user_id, world_slug);

-- 2. Lock down world_progress with RLS and read-only privileges for users
alter table public.world_progress enable row level security;

revoke all on public.world_progress from public, anon, authenticated;
grant select on public.world_progress to authenticated;

drop policy if exists "Users can read own world progress" on public.world_progress;
create policy "Users can read own world progress"
  on public.world_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Remove direct client write policies (all writes must go through complete_world_level RPC)
drop policy if exists "Users can insert own world progress" on public.world_progress;
drop policy if exists "Users can update own world progress" on public.world_progress;
drop policy if exists "Users can delete own world progress" on public.world_progress;

-- 3. Protect profiles reward columns (xp, coins, stars, current_level) from direct edits
-- Preserves onboarding & profile updates (full_name, username, avatar, preferred_languages, experience_level, onboarding_completed)
revoke update on public.profiles from authenticated;
grant update (
  full_name,
  username,
  avatar,
  preferred_languages,
  experience_level,
  onboarding_completed
) on public.profiles to authenticated;

create or replace function public.protect_profile_rewards()
returns trigger
language plpgsql
as $$
begin
  if current_setting('codeverse.allow_reward_write', true) is distinct from 'on' then
    if tg_op = 'INSERT' then
      new.xp := 0;
      new.coins := 0;
      new.stars := 0;
      new.current_level := 1;
    elsif tg_op = 'UPDATE' then
      if new.xp is distinct from old.xp
         or new.coins is distinct from old.coins
         or new.stars is distinct from old.stars
         or new.current_level is distinct from old.current_level then
        raise exception 'Direct modification of xp, coins, stars, or current_level is forbidden'
          using errcode = '42501';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists on_profiles_protect_rewards on public.profiles;
create trigger on_profiles_protect_rewards
  before insert or update on public.profiles
  for each row
  execute function public.protect_profile_rewards();

-- 4. Secure SECURITY DEFINER RPC for atomic level completion & reward granting
create or replace function public.complete_world_level(
  p_world_slug text,
  p_level_number integer
)
returns table (
  already_completed boolean,
  xp_awarded integer,
  coins_awarded integer,
  stars_awarded integer,
  total_xp integer,
  total_coins integer,
  current_level integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_profile public.profiles%rowtype;
  v_xp_reward integer;
  v_coin_reward integer;
  v_inserted_id uuid;
  v_new_xp integer;
  v_new_coins integer;
  v_new_stars integer;
  v_new_level integer;
begin
  -- Verify authenticated user identity inside the database function
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required to complete levels'
      using errcode = '42501';
  end if;

  -- Validate world and level bounds
  if p_world_slug not in ('python', 'java', 'c', 'web-development', 'dsa') then
    raise exception 'Invalid world slug: %', p_world_slug
      using errcode = '22023';
  end if;

  if p_level_number is null or p_level_number < 1 or p_level_number > 10 then
    raise exception 'Invalid level number: %', p_level_number
      using errcode = '22023';
  end if;

  -- Authoritative server-side reward schedule (cannot be overridden by caller)
  if p_world_slug = 'dsa' then
    v_xp_reward := case p_level_number
      when 1 then 120
      when 2 then 140
      when 3 then 160
      when 4 then 180
      when 5 then 200
      when 6 then 220
      when 7 then 250
      when 8 then 280
      when 9 then 320
      when 10 then 400
    end;
    v_coin_reward := case p_level_number
      when 1 then 30
      when 2 then 35
      when 3 then 40
      when 4 then 45
      when 5 then 50
      when 6 then 55
      when 7 then 65
      when 8 then 75
      when 9 then 90
      when 10 then 120
    end;
  else
    v_xp_reward := case p_level_number
      when 1 then 100
      when 2 then 120
      when 3 then 140
      when 4 then 160
      when 5 then 180
      when 6 then 200
      when 7 then 225
      when 8 then 250
      when 9 then 280
      when 10 then 400
    end;
    v_coin_reward := case p_level_number
      when 1 then 25
      when 2 then 30
      when 3 then 35
      when 4 then 40
      when 5 then 45
      when 6 then 50
      when 7 then 60
      when 8 then 70
      when 9 then 80
      when 10 then 120
    end;
  end if;

  -- Ensure a profile row exists and lock it for atomic reward updates
  insert into public.profiles (id)
  values (v_user_id)
  on conflict (id) do nothing;

  select *
    into v_profile
    from public.profiles
   where id = v_user_id
     for update;

  -- Enforce world unlock prerequisites for Algorithm Universe (DSA)
  if p_world_slug = 'dsa'
     and v_profile.xp < 200
     and v_profile.experience_level not in ('Advanced', 'Expert') then
    raise exception 'Algorithm Universe (DSA) requires 200+ XP or Advanced/Expert rank'
      using errcode = '42501';
  end if;

  -- Enforce progressive level unlocking
  if p_level_number > 1 and not exists (
    select 1
      from public.world_progress wp
     where wp.user_id = v_user_id
       and wp.world_slug = p_world_slug
       and wp.level_number = p_level_number - 1
  ) then
    raise exception 'Complete level % before unlocking level %', p_level_number - 1, p_level_number
      using errcode = '42501';
  end if;

  -- Insert completion record idempotently to prevent duplicate reward claims
  insert into public.world_progress (
    user_id,
    world_slug,
    level_number,
    stars_earned,
    xp_earned,
    boss_defeated
  )
  values (
    v_user_id,
    p_world_slug,
    p_level_number,
    3,
    v_xp_reward,
    true
  )
  on conflict (user_id, world_slug, level_number) do nothing
  returning id into v_inserted_id;

  if v_inserted_id is null then
    -- Replay: already completed, return 0 new rewards
    return query select
      true,
      0,
      0,
      3,
      v_profile.xp,
      v_profile.coins,
      v_profile.current_level;
    return;
  end if;

  v_new_xp := v_profile.xp + v_xp_reward;
  v_new_coins := v_profile.coins + v_coin_reward;
  v_new_stars := v_profile.stars + 3;
  v_new_level := greatest(1, floor(v_new_xp / 250.0)::integer + 1);

  -- Allow reward update strictly for this transaction inside SECURITY DEFINER
  perform set_config('codeverse.allow_reward_write', 'on', true);

  update public.profiles
     set xp = v_new_xp,
         coins = v_new_coins,
         stars = v_new_stars,
         current_level = v_new_level
   where id = v_user_id;

  perform set_config('codeverse.allow_reward_write', 'off', true);

  return query select
    false,
    v_xp_reward,
    v_coin_reward,
    3,
    v_new_xp,
    v_new_coins,
    v_new_level;
end;
$$;

revoke all on function public.complete_world_level(text, integer) from public, anon;
grant execute on function public.complete_world_level(text, integer) to authenticated;
