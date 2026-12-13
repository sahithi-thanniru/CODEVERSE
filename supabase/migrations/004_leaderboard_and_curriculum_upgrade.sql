-- CODEVERSE Milestone 6: 26-Slug Worlds, Unified 3-Stage Curriculum & Live Leaderboard
-- Run this script in the Supabase SQL Editor (Project -> SQL Editor -> New Query).
-- Safe and self-contained on top of 001_create_profiles.sql + 002_create_world_progress.sql
-- (even if 003_scalable_curriculum_architecture.sql was skipped) as well as on top of 003.
-- Idempotent and non-destructive: preserves all existing profiles, XP, coins,
-- stars, badges, and completed levels.

-- ============================================================================
-- 1. Ensure public.world_progress exists & has all Milestone 5/6 columns
-- ============================================================================
create table if not exists public.world_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  world_slug text not null,
  level_number integer not null,
  stars_earned integer not null default 3 check (stars_earned between 1 and 3),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  boss_defeated boolean not null default true,
  completed_at timestamptz not null default timezone('utc', now()),
  unique (user_id, world_slug, level_number)
);

-- Add columns from 003 safely if 003 was not executed prior to 004
alter table public.world_progress
  add column if not exists stage text,
  add column if not exists chapter_number integer,
  add column if not exists assessment_type text not null default 'level',
  add column if not exists bonus_coins integer not null default 0;

-- Drop old check constraints before backfilling and applying expanded constraints
alter table public.world_progress
  drop constraint if exists world_progress_world_slug_check;

alter table public.world_progress
  drop constraint if exists world_progress_level_number_check;

alter table public.world_progress
  drop constraint if exists world_progress_assessment_type_check;

alter table public.world_progress
  drop constraint if exists world_progress_stage_check;

-- Backfill stage, chapter_number, and assessment_type cleanly without deleting rows
update public.world_progress
set
  stage = case
    when level_number <= 50 then 'Beginner'
    when level_number <= 100 then 'Intermediate'
    else 'Advanced'
  end,
  chapter_number = ceil(level_number / 10.0)::integer,
  assessment_type = case
    when level_number % 50 = 0 then 'stage_boss'
    when level_number % 10 = 0 then 'chapter_test'
    else 'level'
  end
where stage is distinct from (
  case
    when level_number <= 50 then 'Beginner'
    when level_number <= 100 then 'Intermediate'
    else 'Advanced'
  end
)
or chapter_number is distinct from ceil(level_number / 10.0)::integer
or assessment_type is distinct from (
  case
    when level_number % 50 = 0 then 'stage_boss'
    when level_number % 10 = 0 then 'chapter_test'
    else 'level'
  end
);

alter table public.world_progress
  add constraint world_progress_world_slug_check
  check (
    world_slug in (
      'python', 'c', 'cpp', 'java', 'javascript',
      'html', 'css', 'responsive-web-design', 'react', 'nodejs', 'typescript',
      'sql', 'mysql', 'postgresql', 'mongodb',
      'dsa', 'oop', 'problem-solving', 'git-github',
      'ai', 'machine-learning', 'data-science', 'numpy', 'pandas',
      'web-development', 'aiml'
    )
  );

-- Allow up to 250 in storage constraint for legacy 003 compatibility while RPC enforces 1..150
alter table public.world_progress
  add constraint world_progress_level_number_check
  check (level_number between 1 and 250);

alter table public.world_progress
  add constraint world_progress_assessment_type_check
  check (assessment_type in ('level', 'chapter_test', 'stage_boss'));

alter table public.world_progress
  add constraint world_progress_stage_check
  check (stage in ('Beginner', 'Intermediate', 'Advanced'));

create index if not exists world_progress_user_world_idx
  on public.world_progress (user_id, world_slug);

create index if not exists world_progress_user_completed_idx
  on public.world_progress (user_id, completed_at);

alter table public.world_progress enable row level security;

revoke all on table public.world_progress from public, anon, authenticated;
grant select on table public.world_progress to authenticated;

drop policy if exists "Users can read own world progress" on public.world_progress;
create policy "Users can read own world progress"
  on public.world_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 2. Ensure public.user_world_states exists & supports all 26 slugs + 3 stages
-- ============================================================================
create table if not exists public.user_world_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  world_slug text not null,
  unlocked_up_to_level integer not null default 1 check (unlocked_up_to_level between 1 and 250),
  placement_stage text,
  unlocked_badges text[] not null default '{}',
  weak_topics text[] not null default '{}',
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, world_slug)
);

alter table public.user_world_states
  drop constraint if exists user_world_states_world_slug_check;

alter table public.user_world_states
  drop constraint if exists user_world_states_placement_stage_check;

update public.user_world_states
set placement_stage = case placement_stage
  when 'Basic' then 'Beginner'
  when 'Expert' then 'Advanced'
  else placement_stage
end
where placement_stage in ('Basic', 'Expert');

alter table public.user_world_states
  add constraint user_world_states_world_slug_check
  check (
    world_slug in (
      'python', 'c', 'cpp', 'java', 'javascript',
      'html', 'css', 'responsive-web-design', 'react', 'nodejs', 'typescript',
      'sql', 'mysql', 'postgresql', 'mongodb',
      'dsa', 'oop', 'problem-solving', 'git-github',
      'ai', 'machine-learning', 'data-science', 'numpy', 'pandas',
      'web-development', 'aiml'
    )
  );

alter table public.user_world_states
  add constraint user_world_states_placement_stage_check
  check (
    placement_stage is null or placement_stage in ('Beginner', 'Intermediate', 'Advanced')
  );

create index if not exists user_world_states_user_idx
  on public.user_world_states (user_id, world_slug);

alter table public.user_world_states enable row level security;

revoke all on table public.user_world_states from public, anon, authenticated;
grant select on table public.user_world_states to authenticated;

drop policy if exists "Users can view their own world states" on public.user_world_states;
create policy "Users can view their own world states"
  on public.user_world_states
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 3. Ensure public.learning_telemetry exists & supports all 26 slugs
-- ============================================================================
create table if not exists public.learning_telemetry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  world_slug text not null,
  topic text not null,
  attempts integer not null default 0 check (attempts >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  hints_used integer not null default 0 check (hints_used >= 0),
  last_practiced_at timestamptz not null default timezone('utc', now()),
  unique (user_id, world_slug, topic)
);

alter table public.learning_telemetry
  drop constraint if exists learning_telemetry_world_slug_check;

alter table public.learning_telemetry
  add constraint learning_telemetry_world_slug_check
  check (
    world_slug in (
      'python', 'c', 'cpp', 'java', 'javascript',
      'html', 'css', 'responsive-web-design', 'react', 'nodejs', 'typescript',
      'sql', 'mysql', 'postgresql', 'mongodb',
      'dsa', 'oop', 'problem-solving', 'git-github',
      'ai', 'machine-learning', 'data-science', 'numpy', 'pandas',
      'web-development', 'aiml'
    )
  );

create index if not exists learning_telemetry_user_world_idx
  on public.learning_telemetry (user_id, world_slug);

alter table public.learning_telemetry enable row level security;

revoke all on table public.learning_telemetry from public, anon, authenticated;
grant select on table public.learning_telemetry to authenticated;

drop policy if exists "Users can view their own learning telemetry" on public.learning_telemetry;
create policy "Users can view their own learning telemetry"
  on public.learning_telemetry
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 4. Update complete_world_level RPC for unified 3 stages (Levels 1..150) & 26 slugs
-- ============================================================================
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
  v_stars_reward integer := 3;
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
    'python', 'c', 'cpp', 'java', 'javascript',
    'html', 'css', 'responsive-web-design', 'react', 'nodejs', 'typescript',
    'sql', 'mysql', 'postgresql', 'mongodb',
    'dsa', 'oop', 'problem-solving', 'git-github',
    'ai', 'machine-learning', 'data-science', 'numpy', 'pandas',
    'web-development', 'aiml'
  ) then
    raise exception 'Invalid coding world slug';
  end if;

  if p_level_number is null or p_level_number < 1 or p_level_number > 150 then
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

  insert into public.user_world_states (user_id, world_slug, unlocked_up_to_level)
  values (v_user_id, p_world_slug, 1)
  on conflict (user_id, world_slug) do nothing;

  select *
  into v_world_state
  from public.user_world_states
  where user_id = v_user_id
    and world_slug = p_world_slug
  for update;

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
    when p_level_number <= 100 then 'Intermediate'
    else 'Advanced'
  end;

  v_chapter := ceil(p_level_number / 10.0)::integer;

  v_assessment_type := case
    when p_level_number % 50 = 0 then 'stage_boss'
    when p_level_number % 10 = 0 then 'chapter_test'
    else 'level'
  end;

  v_xp_reward := 110 + ((p_level_number - 1) * 10);
  v_coin_reward := 25 + ((p_level_number - 1) * 3);

  if v_assessment_type = 'chapter_test' then
    v_xp_reward := v_xp_reward + 120;
    v_coin_reward := v_coin_reward + 45;
  elsif v_assessment_type = 'stage_boss' then
    v_xp_reward := v_xp_reward + 300;
    v_coin_reward := v_coin_reward + 110;
    v_bonus_coins := floor(random() * 51)::integer + 50;
    v_milestone_badge := upper(replace(p_world_slug, '-', '_')) || '_' || upper(v_stage) || '_MASTER';
    v_stage_unlocked := case p_level_number
      when 50 then 'Intermediate'
      when 100 then 'Advanced'
      else null
    end;
  end if;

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
    least(150, p_level_number + 1)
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

revoke all on function public.complete_world_level(text, integer) from public, anon, authenticated;
grant execute on function public.complete_world_level(text, integer) to authenticated;

-- ============================================================================
-- 5. Update placement & telemetry RPCs for all 26 slugs and 3 unified stages
-- ============================================================================
drop function if exists public.submit_placement_result(text, text);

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
  v_stage text;
  v_unlock_level integer;
  v_final_unlock integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_world_slug not in (
    'python', 'c', 'cpp', 'java', 'javascript',
    'html', 'css', 'responsive-web-design', 'react', 'nodejs', 'typescript',
    'sql', 'mysql', 'postgresql', 'mongodb',
    'dsa', 'oop', 'problem-solving', 'git-github',
    'ai', 'machine-learning', 'data-science', 'numpy', 'pandas',
    'web-development', 'aiml'
  ) then
    raise exception 'Invalid coding world slug';
  end if;

  v_stage := case p_target_stage
    when 'Intermediate' then 'Intermediate'
    when 'Advanced' then 'Advanced'
    else 'Beginner'
  end;

  v_unlock_level := case v_stage
    when 'Intermediate' then 51
    when 'Advanced' then 101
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
    v_stage
  )
  on conflict (user_id, world_slug)
  do update set
    unlocked_up_to_level = greatest(user_world_states.unlocked_up_to_level, v_unlock_level),
    placement_stage = v_stage,
    updated_at = timezone('utc', now())
  returning unlocked_up_to_level into v_final_unlock;

  return jsonb_build_object(
    'world_slug', p_world_slug,
    'placement_stage', v_stage,
    'unlocked_up_to_level', v_final_unlock
  );
end;
$$;

revoke all on function public.submit_placement_result(text, text) from public, anon, authenticated;
grant execute on function public.submit_placement_result(text, text) to authenticated;

drop function if exists public.record_learning_telemetry(text, text, boolean, integer);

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
    'python', 'c', 'cpp', 'java', 'javascript',
    'html', 'css', 'responsive-web-design', 'react', 'nodejs', 'typescript',
    'sql', 'mysql', 'postgresql', 'mongodb',
    'dsa', 'oop', 'problem-solving', 'git-github',
    'ai', 'machine-learning', 'data-science', 'numpy', 'pandas',
    'web-development', 'aiml'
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

revoke all on function public.record_learning_telemetry(text, text, boolean, integer) from public, anon, authenticated;
grant execute on function public.record_learning_telemetry(text, text, boolean, integer) to authenticated;

-- ============================================================================
-- 6. Privacy-Safe Global Leaderboard RPCs (no email, full_name, or private cols)
-- ============================================================================
drop function if exists public.get_leaderboard(integer, integer);

create or replace function public.get_leaderboard(
  p_limit integer default 10,
  p_offset integer default 0
)
returns table (
  rank bigint,
  username text,
  avatar text,
  xp integer,
  current_level integer,
  stars integer,
  completed_levels bigint,
  streak_days integer,
  is_current_user boolean,
  total_players bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with user_days as (
    select distinct
      wp.user_id,
      (wp.completed_at at time zone 'utc')::date as active_date
    from public.world_progress wp
  ),
  grouped_days as (
    select
      ud.user_id,
      ud.active_date,
      ud.active_date - (row_number() over (partition by ud.user_id order by ud.active_date asc))::integer as grp
    from user_days ud
  ),
  streak_runs as (
    select
      gd.user_id,
      max(gd.active_date) as run_end,
      count(*)::integer as run_length
    from grouped_days gd
    group by gd.user_id, gd.grp
  ),
  current_streaks as (
    select distinct on (sr.user_id)
      sr.user_id,
      case
        when sr.run_end >= ((timezone('utc', now()))::date - 1) then sr.run_length
        else 0
      end as current_streak
    from streak_runs sr
    order by sr.user_id, sr.run_end desc
  ),
  completed_counts as (
    select
      wp.user_id,
      count(*)::bigint as completed_levels
    from public.world_progress wp
    group by wp.user_id
  ),
  ranked as (
    select
      row_number() over (
        order by
          p.xp desc,
          coalesce(cc.completed_levels, 0) desc,
          p.stars desc,
          p.created_at asc
      ) as rank,
      coalesce(p.username, 'hero_' || left(p.id::text, 6)) as username,
      p.avatar,
      p.xp,
      p.current_level,
      p.stars,
      coalesce(cc.completed_levels, 0)::bigint as completed_levels,
      coalesce(cs.current_streak, 0)::integer as streak_days,
      coalesce(p.id = auth.uid(), false) as is_current_user,
      count(*) over ()::bigint as total_players
    from public.profiles p
    left join completed_counts cc on cc.user_id = p.id
    left join current_streaks cs on cs.user_id = p.id
    where p.onboarding_completed = true
      and p.username is not null
  )
  select
    r.rank,
    r.username,
    r.avatar,
    r.xp,
    r.current_level,
    r.stars,
    r.completed_levels,
    r.streak_days,
    r.is_current_user,
    r.total_players
  from ranked r
  order by r.rank asc
  limit least(50, greatest(1, coalesce(p_limit, 10)))
  offset greatest(0, coalesce(p_offset, 0));
$$;

revoke all on function public.get_leaderboard(integer, integer) from public, anon, authenticated;
grant execute on function public.get_leaderboard(integer, integer) to anon, authenticated;

drop function if exists public.get_my_leaderboard_rank();

create or replace function public.get_my_leaderboard_rank()
returns table (
  rank bigint,
  username text,
  avatar text,
  xp integer,
  current_level integer,
  stars integer,
  completed_levels bigint,
  streak_days integer,
  total_players bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with user_days as (
    select distinct
      wp.user_id,
      (wp.completed_at at time zone 'utc')::date as active_date
    from public.world_progress wp
  ),
  grouped_days as (
    select
      ud.user_id,
      ud.active_date,
      ud.active_date - (row_number() over (partition by ud.user_id order by ud.active_date asc))::integer as grp
    from user_days ud
  ),
  streak_runs as (
    select
      gd.user_id,
      max(gd.active_date) as run_end,
      count(*)::integer as run_length
    from grouped_days gd
    group by gd.user_id, gd.grp
  ),
  current_streaks as (
    select distinct on (sr.user_id)
      sr.user_id,
      case
        when sr.run_end >= ((timezone('utc', now()))::date - 1) then sr.run_length
        else 0
      end as current_streak
    from streak_runs sr
    order by sr.user_id, sr.run_end desc
  ),
  completed_counts as (
    select
      wp.user_id,
      count(*)::bigint as completed_levels
    from public.world_progress wp
    group by wp.user_id
  ),
  ranked as (
    select
      p.id,
      row_number() over (
        order by
          p.xp desc,
          coalesce(cc.completed_levels, 0) desc,
          p.stars desc,
          p.created_at asc
      ) as rank,
      coalesce(p.username, 'hero_' || left(p.id::text, 6)) as username,
      p.avatar,
      p.xp,
      p.current_level,
      p.stars,
      coalesce(cc.completed_levels, 0)::bigint as completed_levels,
      coalesce(cs.current_streak, 0)::integer as streak_days,
      count(*) over ()::bigint as total_players
    from public.profiles p
    left join completed_counts cc on cc.user_id = p.id
    left join current_streaks cs on cs.user_id = p.id
    where p.onboarding_completed = true
      and p.username is not null
  )
  select
    r.rank,
    r.username,
    r.avatar,
    r.xp,
    r.current_level,
    r.stars,
    r.completed_levels,
    r.streak_days,
    r.total_players
  from ranked r
  where r.id = auth.uid();
$$;

revoke all on function public.get_my_leaderboard_rank() from public, anon, authenticated;
grant execute on function public.get_my_leaderboard_rank() to authenticated;
