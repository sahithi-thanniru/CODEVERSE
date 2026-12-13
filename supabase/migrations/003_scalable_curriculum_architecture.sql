-- CODEVERSE Milestone 5: Scalable 250-Level Coding Worlds Architecture
-- Run this script in the Supabase SQL Editor (Project -> SQL Editor -> New Query).
-- Safe to run on top of 001_create_profiles.sql and 002_create_world_progress.sql:
-- preserves all existing profiles and world_progress rows while expanding support
-- to 9 coding worlds, 5 difficulty stages (250 levels), placement tracking, and AI learning telemetry.

-- 1. Upgrade public.world_progress non-destructively
alter table public.world_progress
  add column if not exists stage text,
  add column if not exists chapter_number integer,
  add column if not exists assessment_type text not null default 'level',
  add column if not exists bonus_coins integer not null default 0;

alter table public.world_progress
  drop constraint if exists world_progress_world_slug_check;

alter table public.world_progress
  add constraint world_progress_world_slug_check
  check (
    world_slug in (
      'python',
      'java',
      'c',
      'cpp',
      'javascript',
      'web-development',
      'sql',
      'dsa',
      'aiml'
    )
  );

alter table public.world_progress
  drop constraint if exists world_progress_level_number_check;

alter table public.world_progress
  add constraint world_progress_level_number_check
  check (level_number between 1 and 250);

alter table public.world_progress
  drop constraint if exists world_progress_assessment_type_check;

alter table public.world_progress
  add constraint world_progress_assessment_type_check
  check (assessment_type in ('level', 'chapter_test', 'stage_boss'));

-- Backfill stage and chapter_number for any existing rows from Milestone 4
update public.world_progress
set
  stage = case
    when level_number <= 50 then 'Beginner'
    when level_number <= 100 then 'Basic'
    when level_number <= 150 then 'Intermediate'
    when level_number <= 200 then 'Advanced'
    else 'Expert'
  end,
  chapter_number = ceil(level_number / 10.0)::integer,
  assessment_type = case
    when level_number % 50 = 0 then 'stage_boss'
    when level_number % 10 = 0 then 'chapter_test'
    else 'level'
  end
where stage is null or chapter_number is null;

-- Keep RLS strict: authenticated users can only SELECT their own rows
alter table public.world_progress enable row level security;
revoke insert, update, delete on table public.world_progress from anon, authenticated;
grant select on table public.world_progress to authenticated;

-- 2. Scalable O(1)-per-world user progression state table (250 levels without row bloat)
create table if not exists public.user_world_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  world_slug text not null check (
    world_slug in (
      'python',
      'java',
      'c',
      'cpp',
      'javascript',
      'web-development',
      'sql',
      'dsa',
      'aiml'
    )
  ),
  unlocked_up_to_level integer not null default 1 check (unlocked_up_to_level between 1 and 250),
  placement_stage text check (
    placement_stage is null or placement_stage in ('Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert')
  ),
  unlocked_badges text[] not null default '{}',
  weak_topics text[] not null default '{}',
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, world_slug)
);

create index if not exists user_world_states_user_idx
  on public.user_world_states (user_id, world_slug);

alter table public.user_world_states enable row level security;

revoke all on table public.user_world_states from anon, authenticated;
grant select on table public.user_world_states to authenticated;

drop policy if exists "Users can view their own world states" on public.user_world_states;
create policy "Users can view their own world states"
  on public.user_world_states
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 3. AI Learning Telemetry table (tracks topic accuracy & hint usage per world)
create table if not exists public.learning_telemetry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  world_slug text not null check (
    world_slug in (
      'python',
      'java',
      'c',
      'cpp',
      'javascript',
      'web-development',
      'sql',
      'dsa',
      'aiml'
    )
  ),
  topic text not null,
  attempts integer not null default 0 check (attempts >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  hints_used integer not null default 0 check (hints_used >= 0),
  last_practiced_at timestamptz not null default timezone('utc', now()),
  unique (user_id, world_slug, topic)
);

create index if not exists learning_telemetry_user_world_idx
  on public.learning_telemetry (user_id, world_slug);

alter table public.learning_telemetry enable row level security;

revoke all on table public.learning_telemetry from anon, authenticated;
grant select on table public.learning_telemetry to authenticated;

drop policy if exists "Users can view their own learning telemetry" on public.learning_telemetry;
create policy "Users can view their own learning telemetry"
  on public.learning_telemetry
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 4. Upgrade authoritative server-side level completion RPC
drop function if exists public.complete_world_level(text, integer);

create or replace function public.complete_world_level(
  p_world_slug text,
  p_level_number integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_profile public.profiles%rowtype;
  v_world_state public.user_world_states%rowtype;
  v_stage text;
  v_chapter integer;
  v_assessment_type text;
  v_xp_reward integer;
  v_coin_reward integer;
  v_bonus_coins integer := 0;
  v_stars_reward integer;
  v_milestone_badge text := null;
  v_stage_unlocked text := null;
  v_next_unlock integer;
  v_inserted_rows integer := 0;
  v_new_xp integer;
  v_new_coins integer;
  v_new_stars integer;
  v_new_level integer;
  v_badges text[];
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_world_slug not in (
    'python',
    'java',
    'c',
    'cpp',
    'javascript',
    'web-development',
    'sql',
    'dsa',
    'aiml'
  ) then
    raise exception 'Invalid coding world slug';
  end if;

  if p_level_number is null or p_level_number < 1 or p_level_number > 250 then
    raise exception 'Invalid level number';
  end if;

  select *
  into v_profile
  from public.profiles
  where id = v_user_id
  for update;

  if not found then
    raise exception 'User profile not found';
  end if;

  -- Ensure world state row exists
  insert into public.user_world_states (user_id, world_slug, unlocked_up_to_level)
  values (v_user_id, p_world_slug, 1)
  on conflict (user_id, world_slug) do nothing;

  select *
  into v_world_state
  from public.user_world_states
  where user_id = v_user_id
    and world_slug = p_world_slug
  for update;

  -- Enforce sequential unlock OR placement unlock
  if p_level_number > 1
     and p_level_number > v_world_state.unlocked_up_to_level
     and not exists (
       select 1
       from public.world_progress wp
       where wp.user_id = v_user_id
         and wp.world_slug = p_world_slug
         and wp.level_number = p_level_number - 1
     )
     and not exists (
       select 1
       from public.world_progress wp
       where wp.user_id = v_user_id
         and wp.world_slug = p_world_slug
         and wp.level_number = p_level_number
     ) then
    raise exception 'Previous level must be completed or unlocked via placement first';
  end if;

  v_stage := case
    when p_level_number <= 50 then 'Beginner'
    when p_level_number <= 100 then 'Basic'
    when p_level_number <= 150 then 'Intermediate'
    when p_level_number <= 200 then 'Advanced'
    else 'Expert'
  end;

  v_chapter := ceil(p_level_number / 10.0)::integer;

  v_assessment_type := case
    when p_level_number % 50 = 0 then 'stage_boss'
    when p_level_number % 10 = 0 then 'chapter_test'
    else 'level'
  end;

  -- Deterministic server-side rewards scaled by chapter & assessment tier
  v_xp_reward := 110 + ((p_level_number - 1) * 10);
  v_coin_reward := 25 + ((p_level_number - 1) * 3);
  v_stars_reward := 3;

  if v_assessment_type = 'chapter_test' then
    v_xp_reward := v_xp_reward + 120;
    v_coin_reward := v_coin_reward + 45;
  elsif v_assessment_type = 'stage_boss' then
    v_xp_reward := v_xp_reward + 300;
    v_coin_reward := v_coin_reward + 110;
    -- Server-computed random bonus reward for Major Boss Milestones (50..100 coins)
    v_bonus_coins := floor(random() * 51)::integer + 50;
    v_milestone_badge := upper(replace(p_world_slug, '-', '_')) || '_' || upper(v_stage) || '_MASTER';
    v_stage_unlocked := case p_level_number
      when 50 then 'Basic'
      when 100 then 'Intermediate'
      when 150 then 'Advanced'
      when 200 then 'Expert'
      else null
    end;
  end if;

  -- Idempotent insert prevents duplicate XP/coin/star farming
  insert into public.world_progress (
    user_id,
    world_slug,
    level_number,
    stage,
    chapter_number,
    assessment_type,
    stars_earned,
    xp_earned,
    bonus_coins,
    boss_defeated
  )
  values (
    v_user_id,
    p_world_slug,
    p_level_number,
    v_stage,
    v_chapter,
    v_assessment_type,
    v_stars_reward,
    v_xp_reward,
    v_bonus_coins,
    true
  )
  on conflict (user_id, world_slug, level_number) do nothing;

  get diagnostics v_inserted_rows = row_count;

  v_next_unlock := greatest(
    v_world_state.unlocked_up_to_level,
    least(250, p_level_number + 1)
  );

  v_badges := coalesce(v_world_state.unlocked_badges, '{}');
  if v_inserted_rows > 0 and v_milestone_badge is not null and not (v_milestone_badge = any(v_badges)) then
    v_badges := array_append(v_badges, v_milestone_badge);
  end if;

  update public.user_world_states
  set
    unlocked_up_to_level = v_next_unlock,
    unlocked_badges = v_badges,
    updated_at = timezone('utc', now())
  where user_id = v_user_id
    and world_slug = p_world_slug;

  if v_inserted_rows = 0 then
    return jsonb_build_object(
      'already_completed', true,
      'xp_awarded', 0,
      'coins_awarded', 0,
      'bonus_coins', 0,
      'stars_awarded', 0,
      'assessment_type', v_assessment_type,
      'milestone_badge', null,
      'stage_unlocked', null,
      'unlocked_up_to_level', v_next_unlock,
      'total_xp', v_profile.xp,
      'total_coins', v_profile.coins,
      'total_stars', v_profile.stars,
      'current_level', v_profile.current_level
    );
  end if;

  v_new_xp := v_profile.xp + v_xp_reward;
  v_new_coins := v_profile.coins + v_coin_reward + v_bonus_coins;
  v_new_stars := v_profile.stars + v_stars_reward;
  v_new_level := greatest(1, floor(v_new_xp / 250.0)::integer + 1);

  perform set_config('codeverse.allow_reward_write', 'on', true);

  update public.profiles
  set
    xp = v_new_xp,
    coins = v_new_coins,
    stars = v_new_stars,
    current_level = v_new_level,
    updated_at = timezone('utc', now())
  where id = v_user_id;

  perform set_config('codeverse.allow_reward_write', 'off', true);

  return jsonb_build_object(
    'already_completed', false,
    'xp_awarded', v_xp_reward,
    'coins_awarded', v_coin_reward,
    'bonus_coins', v_bonus_coins,
    'stars_awarded', v_stars_reward,
    'assessment_type', v_assessment_type,
    'milestone_badge', v_milestone_badge,
    'stage_unlocked', v_stage_unlocked,
    'unlocked_up_to_level', v_next_unlock,
    'total_xp', v_new_xp,
    'total_coins', v_new_coins,
    'total_stars', v_new_stars,
    'current_level', v_new_level
  );
end;
$$;

revoke all on function public.complete_world_level(text, integer) from public;
grant execute on function public.complete_world_level(text, integer) to authenticated;

-- 5. Placement test result RPC (unlocks recommended starting stage without skipping prior review access)
create or replace function public.submit_placement_result(
  p_world_slug text,
  p_target_stage text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_unlock_level integer;
  v_final_unlock integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_world_slug not in (
    'python',
    'java',
    'c',
    'cpp',
    'javascript',
    'web-development',
    'sql',
    'dsa',
    'aiml'
  ) then
    raise exception 'Invalid coding world slug';
  end if;

  v_unlock_level := case p_target_stage
    when 'Basic' then 51
    when 'Intermediate' then 101
    when 'Advanced' then 151
    when 'Expert' then 201
    else 1
  end;

  insert into public.user_world_states (
    user_id,
    world_slug,
    unlocked_up_to_level,
    placement_stage
  )
  values (
    v_user_id,
    p_world_slug,
    v_unlock_level,
    p_target_stage
  )
  on conflict (user_id, world_slug)
  do update set
    unlocked_up_to_level = greatest(user_world_states.unlocked_up_to_level, v_unlock_level),
    placement_stage = p_target_stage,
    updated_at = timezone('utc', now())
  returning unlocked_up_to_level into v_final_unlock;

  return jsonb_build_object(
    'world_slug', p_world_slug,
    'placement_stage', p_target_stage,
    'unlocked_up_to_level', v_final_unlock
  );
end;
$$;

revoke all on function public.submit_placement_result(text, text) from public;
grant execute on function public.submit_placement_result(text, text) to authenticated;

-- 6. AI Learning Telemetry RPC (records topic mastery & computes weak topics)
create or replace function public.record_learning_telemetry(
  p_world_slug text,
  p_topic text,
  p_is_correct boolean,
  p_hints_used integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_hints integer;
  v_weak_topics text[];
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_world_slug not in (
    'python',
    'java',
    'c',
    'cpp',
    'javascript',
    'web-development',
    'sql',
    'dsa',
    'aiml'
  ) then
    raise exception 'Invalid coding world slug';
  end if;

  if p_topic is null or length(trim(p_topic)) = 0 then
    raise exception 'Topic is required';
  end if;

  v_hints := greatest(0, least(3, coalesce(p_hints_used, 0)));

  insert into public.learning_telemetry (
    user_id,
    world_slug,
    topic,
    attempts,
    correct_count,
    hints_used,
    last_practiced_at
  )
  values (
    v_user_id,
    p_world_slug,
    trim(p_topic),
    1,
    case when p_is_correct then 1 else 0 end,
    v_hints,
    timezone('utc', now())
  )
  on conflict (user_id, world_slug, topic)
  do update set
    attempts = learning_telemetry.attempts + 1,
    correct_count = learning_telemetry.correct_count + case when p_is_correct then 1 else 0 end,
    hints_used = learning_telemetry.hints_used + v_hints,
    last_practiced_at = timezone('utc', now());

  select coalesce(array_agg(topic order by (correct_count::float / greatest(attempts, 1)) asc), '{}')
  into v_weak_topics
  from public.learning_telemetry
  where user_id = v_user_id
    and world_slug = p_world_slug
    and attempts >= 1
    and (correct_count::float / greatest(attempts, 1)) < 0.7;

  insert into public.user_world_states (
    user_id,
    world_slug,
    weak_topics
  )
  values (
    v_user_id,
    p_world_slug,
    coalesce(v_weak_topics, '{}')
  )
  on conflict (user_id, world_slug)
  do update set
    weak_topics = coalesce(v_weak_topics, '{}'),
    updated_at = timezone('utc', now());

  return jsonb_build_object(
    'world_slug', p_world_slug,
    'weak_topics', coalesce(v_weak_topics, '{}')
  );
end;
$$;

revoke all on function public.record_learning_telemetry(text, text, boolean, integer) from public;
grant execute on function public.record_learning_telemetry(text, text, boolean, integer) to authenticated;
