-- CODEVERSE AI Phase 1: Granular Learning Telemetry & Intelligence Events
-- Run this script in the Supabase SQL Editor AFTER 001, 002, and 004.
-- Idempotent and non-destructive: preserves all existing profiles, XP, coins,
-- stars, world_progress, user_world_states, and learning_telemetry aggregates.

-- ============================================================================
-- 1. Extend public.learning_telemetry with time-on-task & mistake streaks
-- ============================================================================
alter table public.learning_telemetry
  add column if not exists total_time_ms bigint not null default 0 check (total_time_ms >= 0),
  add column if not exists consecutive_misses integer not null default 0 check (consecutive_misses >= 0),
  add column if not exists recent_outcomes boolean[] not null default '{}';

create index if not exists learning_telemetry_user_practiced_idx
  on public.learning_telemetry (user_id, last_practiced_at desc);

-- Keep strict RLS: authenticated users can only SELECT their own rows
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
-- 2. Granular Attempt Events Log (public.learning_attempt_events)
-- ============================================================================
create table if not exists public.learning_attempt_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  world_slug text not null check (
    world_slug in (
      'python', 'c', 'cpp', 'java', 'javascript',
      'html', 'css', 'responsive-web-design', 'react', 'nodejs', 'typescript',
      'sql', 'mysql', 'postgresql', 'mongodb',
      'dsa', 'oop', 'problem-solving', 'git-github',
      'ai', 'machine-learning', 'data-science', 'numpy', 'pandas',
      'web-development', 'aiml'
    )
  ),
  level_number integer check (level_number is null or level_number between 1 and 250),
  mission_id text,
  question_type text check (
    question_type is null or question_type in (
      'multiple_choice',
      'predict_output',
      'find_error',
      'complete_code',
      'coding_challenge'
    )
  ),
  topic text not null,
  is_correct boolean not null,
  attempt_number integer not null default 1 check (attempt_number >= 1 and attempt_number <= 100),
  hints_used integer not null default 0 check (hints_used >= 0 and hints_used <= 3),
  duration_ms integer not null default 0 check (duration_ms >= 0 and duration_ms <= 1800000),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists learning_attempt_events_user_recent_idx
  on public.learning_attempt_events (user_id, created_at desc);

create index if not exists learning_attempt_events_user_world_topic_idx
  on public.learning_attempt_events (user_id, world_slug, topic);

alter table public.learning_attempt_events enable row level security;

-- Read-only to owner; all inserts happen strictly inside SECURITY DEFINER RPC
revoke all on table public.learning_attempt_events from public, anon, authenticated;
grant select on table public.learning_attempt_events to authenticated;

drop policy if exists "Users can view their own attempt events" on public.learning_attempt_events;
create policy "Users can view their own attempt events"
  on public.learning_attempt_events
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 3. Upgrade record_learning_telemetry RPC (backward-compatible 4..9 args)
-- ============================================================================
drop function if exists public.record_learning_telemetry(text, text, boolean, integer);
drop function if exists public.record_learning_telemetry(text, text, boolean, integer, integer, integer, text, text, integer);

create or replace function public.record_learning_telemetry(
  p_world_slug text,
  p_topic text,
  p_is_correct boolean,
  p_hints_used integer default 0,
  p_duration_ms integer default 0,
  p_level_number integer default null,
  p_mission_id text default null,
  p_question_type text default null,
  p_attempt_number integer default 1
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_topic text;
  v_hints integer;
  v_duration_ms integer;
  v_attempt_number integer;
  v_level_number integer;
  v_question_type text;
  v_mission_id text;
  v_existing public.learning_telemetry%rowtype;
  v_next_streak integer;
  v_next_outcomes boolean[];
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

  v_topic := trim(coalesce(p_topic, ''));
  if length(v_topic) = 0 then
    raise exception 'Topic is required';
  end if;
  v_topic := left(v_topic, 120);

  v_hints := greatest(0, least(3, coalesce(p_hints_used, 0)));
  -- Cap solve duration at 30 minutes per submission to avoid idle-tab distortion
  v_duration_ms := greatest(0, least(1800000, coalesce(p_duration_ms, 0)));
  v_attempt_number := greatest(1, least(100, coalesce(p_attempt_number, 1)));
  v_level_number := case
    when p_level_number is not null and p_level_number between 1 and 250 then p_level_number
    else null
  end;
  v_question_type := case
    when p_question_type in (
      'multiple_choice',
      'predict_output',
      'find_error',
      'complete_code',
      'coding_challenge'
    ) then p_question_type
    else null
  end;
  v_mission_id := nullif(left(trim(coalesce(p_mission_id, '')), 120), '');

  -- 1. Record granular attempt event for trend & mistake-pattern analysis
  insert into public.learning_attempt_events (
    user_id,
    world_slug,
    level_number,
    mission_id,
    question_type,
    topic,
    is_correct,
    attempt_number,
    hints_used,
    duration_ms
  )
  values (
    v_user_id,
    p_world_slug,
    v_level_number,
    v_mission_id,
    v_question_type,
    v_topic,
    coalesce(p_is_correct, false),
    v_attempt_number,
    v_hints,
    v_duration_ms
  );

  -- 2. Lock or create per-topic summary row cleanly
  insert into public.learning_telemetry (
    user_id,
    world_slug,
    topic,
    attempts,
    correct_count,
    hints_used,
    total_time_ms,
    consecutive_misses,
    recent_outcomes,
    last_practiced_at
  )
  values (
    v_user_id,
    p_world_slug,
    v_topic,
    1,
    case when p_is_correct then 1 else 0 end,
    v_hints,
    v_duration_ms,
    case when p_is_correct then 0 else 1 end,
    array[coalesce(p_is_correct, false)],
    timezone('utc', now())
  )
  on conflict (user_id, world_slug, topic) do nothing;

  if not found then
    select *
    into v_existing
    from public.learning_telemetry
    where user_id = v_user_id
      and world_slug = p_world_slug
      and topic = v_topic
    for update;

    v_next_streak := case
      when coalesce(p_is_correct, false) then 0
      else coalesce(v_existing.consecutive_misses, 0) + 1
    end;

    v_next_outcomes := coalesce(v_existing.recent_outcomes, '{}') || coalesce(p_is_correct, false);
    if coalesce(array_length(v_next_outcomes, 1), 0) > 10 then
      v_next_outcomes := v_next_outcomes[
        (array_length(v_next_outcomes, 1) - 9):array_length(v_next_outcomes, 1)
      ];
    end if;

    update public.learning_telemetry
    set
      attempts = learning_telemetry.attempts + 1,
      correct_count = learning_telemetry.correct_count + case when p_is_correct then 1 else 0 end,
      hints_used = learning_telemetry.hints_used + v_hints,
      total_time_ms = learning_telemetry.total_time_ms + v_duration_ms,
      consecutive_misses = v_next_streak,
      recent_outcomes = v_next_outcomes,
      last_practiced_at = timezone('utc', now())
    where id = v_existing.id;
  end if;

  -- 3. Recompute weak topics for this world (avoid single-miss false positives: require >= 2 attempts)
  select coalesce(
    array_agg(topic order by (correct_count::float / greatest(attempts, 1)) asc),
    '{}'
  )
  into v_weak_topics
  from public.learning_telemetry
  where user_id = v_user_id
    and world_slug = p_world_slug
    and attempts >= 2
    and (
      (correct_count::float / greatest(attempts, 1)) < 0.7
      or consecutive_misses >= 2
    );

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

revoke all on function public.record_learning_telemetry(
  text, text, boolean, integer, integer, integer, text, text, integer
) from public, anon, authenticated;

grant execute on function public.record_learning_telemetry(
  text, text, boolean, integer, integer, integer, text, text, integer
) to authenticated;
