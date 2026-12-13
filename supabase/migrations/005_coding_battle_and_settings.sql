-- CODEVERSE Milestone 7: Coding Battle Arena & User Settings
-- Run this script in the Supabase SQL Editor AFTER 001, 002, and 004.
-- Idempotent and non-destructive: preserves all existing profiles, XP, coins,
-- stars, world progress, and leaderboard standings.

-- ============================================================================
-- 1. Private Per-User Settings Table (public.user_settings)
-- ============================================================================
create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  learning_difficulty text not null default 'Adaptive'
    check (learning_difficulty in ('Adaptive', 'Beginner', 'Intermediate', 'Advanced')),
  daily_goal_minutes integer not null default 20
    check (daily_goal_minutes in (10, 20, 30, 45, 60)),
  editor_theme text not null default 'cyber-navy'
    check (editor_theme in ('cyber-navy', 'midnight-purple', 'matrix-cyan', 'high-contrast')),
  appearance_mode text not null default 'dark'
    check (appearance_mode in ('dark', 'light', 'system')),
  animations_enabled boolean not null default true,
  reduced_motion boolean not null default false,
  master_sound boolean not null default true,
  reward_sound boolean not null default true,
  battle_sound boolean not null default true,
  sound_volume integer not null default 75 check (sound_volume between 0 and 100),
  notify_achievements boolean not null default true,
  notify_battle_invites boolean not null default true,
  notify_learning_reminders boolean not null default true,
  notify_level_completions boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.user_settings enable row level security;

revoke all on table public.user_settings from public, anon, authenticated;
grant select, insert, update, delete on table public.user_settings to authenticated;

drop policy if exists "Users can read own settings" on public.user_settings;
create policy "Users can read own settings"
  on public.user_settings
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own settings" on public.user_settings;
create policy "Users can insert own settings"
  on public.user_settings
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own settings" on public.user_settings;
create policy "Users can update own settings"
  on public.user_settings
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own settings" on public.user_settings;
create policy "Users can delete own settings"
  on public.user_settings
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop trigger if exists on_user_settings_updated on public.user_settings;
create trigger on_user_settings_updated
  before update on public.user_settings
  for each row
  execute function public.handle_profiles_updated_at();

-- ============================================================================
-- 2. Competitive Battle Stats (strictly separate from normal level XP/coins)
-- ============================================================================
create table if not exists public.battle_stats (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  battle_rating integer not null default 1000 check (battle_rating >= 100),
  battles_played integer not null default 0 check (battles_played >= 0),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  draws integer not null default 0 check (draws >= 0),
  current_win_streak integer not null default 0 check (current_win_streak >= 0),
  best_win_streak integer not null default 0 check (best_win_streak >= 0),
  battle_xp integer not null default 0 check (battle_xp >= 0),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.battle_stats enable row level security;

-- Read-only to owner; all rating/win/streak mutations run only in SECURITY DEFINER RPCs
revoke all on table public.battle_stats from public, anon, authenticated;
grant select on table public.battle_stats to authenticated;

drop policy if exists "Users can view own battle stats" on public.battle_stats;
create policy "Users can view own battle stats"
  on public.battle_stats
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 3. Battle Rooms (Quick Matchmaking Queue & Private Friend Rooms)
-- ============================================================================
create table if not exists public.battle_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text unique not null,
  mode text not null check (mode in ('quick', 'friend')),
  challenge_id text not null,
  language text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  time_limit_seconds integer not null default 180 check (time_limit_seconds between 60 and 900),
  host_user_id uuid not null references public.profiles(id) on delete cascade,
  guest_user_id uuid references public.profiles(id) on delete set null,
  host_score integer,
  guest_score integer,
  host_passed_tests integer,
  guest_passed_tests integer,
  host_elapsed_seconds integer,
  guest_elapsed_seconds integer,
  host_submitted boolean not null default false,
  guest_submitted boolean not null default false,
  status text not null default 'waiting'
    check (status in ('waiting', 'active', 'completed', 'cancelled')),
  winner_user_id uuid references public.profiles(id) on delete set null,
  rewards_applied boolean not null default false,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists battle_rooms_status_mode_idx
  on public.battle_rooms (mode, status, created_at desc);

create index if not exists battle_rooms_host_idx
  on public.battle_rooms (host_user_id, created_at desc);

create index if not exists battle_rooms_guest_idx
  on public.battle_rooms (guest_user_id, created_at desc);

alter table public.battle_rooms enable row level security;

revoke all on table public.battle_rooms from public, anon, authenticated;
grant select on table public.battle_rooms to authenticated;

drop policy if exists "Participants can view their battle rooms" on public.battle_rooms;
create policy "Participants can view their battle rooms"
  on public.battle_rooms
  for select
  to authenticated
  using (auth.uid() = host_user_id or auth.uid() = guest_user_id);

-- ============================================================================
-- 4. Battle History & Duplicate Submission Guard (public.battle_matches)
-- ============================================================================
create table if not exists public.battle_matches (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.battle_rooms(id) on delete set null,
  session_token text not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('quick', 'quick_demo', 'friend', 'practice')),
  challenge_id text not null,
  language text not null,
  opponent_label text not null,
  outcome text not null check (outcome in ('win', 'loss', 'draw', 'completed')),
  user_score integer not null check (user_score >= 0),
  opponent_score integer,
  passed_tests integer not null check (passed_tests >= 0),
  total_tests integer not null check (total_tests > 0),
  elapsed_seconds integer not null check (elapsed_seconds >= 0),
  battle_xp_awarded integer not null default 0 check (battle_xp_awarded >= 0),
  rating_delta integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, session_token)
);

create index if not exists battle_matches_user_created_idx
  on public.battle_matches (user_id, created_at desc);

alter table public.battle_matches enable row level security;

revoke all on table public.battle_matches from public, anon, authenticated;
grant select on table public.battle_matches to authenticated;

drop policy if exists "Users can view own battle matches" on public.battle_matches;
create policy "Users can view own battle matches"
  on public.battle_matches
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 5. Battle RPCs (Server-Verified Rooms, Matchmaking & Competitive Rewards)
-- ============================================================================
drop function if exists public.create_battle_room(text, text, text, text, integer);

create or replace function public.create_battle_room(
  p_mode text,
  p_challenge_id text,
  p_language text,
  p_difficulty text,
  p_time_limit_seconds integer default 180
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_code text;
  v_room public.battle_rooms%rowtype;
  v_try integer := 0;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_mode not in ('quick', 'friend') then
    raise exception 'Invalid battle room mode';
  end if;

  if p_difficulty not in ('Easy', 'Medium', 'Hard') then
    raise exception 'Invalid battle difficulty';
  end if;

  insert into public.battle_stats (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  loop
    v_try := v_try + 1;
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    begin
      insert into public.battle_rooms (
        room_code,
        mode,
        challenge_id,
        language,
        difficulty,
        time_limit_seconds,
        host_user_id,
        status
      )
      values (
        v_code,
        p_mode,
        trim(p_challenge_id),
        trim(p_language),
        p_difficulty,
        greatest(60, least(900, coalesce(p_time_limit_seconds, 180))),
        v_user_id,
        'waiting'
      )
      returning * into v_room;
      exit;
    exception when unique_violation then
      if v_try >= 5 then
        raise exception 'Could not allocate unique room code';
      end if;
    end;
  end loop;

  return jsonb_build_object(
    'id', v_room.id,
    'room_code', v_room.room_code,
    'mode', v_room.mode,
    'challenge_id', v_room.challenge_id,
    'language', v_room.language,
    'difficulty', v_room.difficulty,
    'time_limit_seconds', v_room.time_limit_seconds,
    'status', v_room.status
  );
end;
$$;

revoke all on function public.create_battle_room(text, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.create_battle_room(text, text, text, text, integer) to authenticated;

drop function if exists public.matchmake_quick_battle(text, text, text, integer);

create or replace function public.matchmake_quick_battle(
  p_challenge_id text,
  p_language text,
  p_difficulty text,
  p_time_limit_seconds integer default 180
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_my_rating integer := 1000;
  v_room public.battle_rooms%rowtype;
  v_opponent public.profiles%rowtype;
  v_opp_rating integer := 1000;
  v_created jsonb;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.battle_stats (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  select battle_rating
  into v_my_rating
  from public.battle_stats
  where user_id = v_user_id;

  -- Clean up caller's stale waiting quick rooms first
  update public.battle_rooms
  set status = 'cancelled'
  where host_user_id = v_user_id
    and mode = 'quick'
    and status = 'waiting';

  -- Find another waiting real human player close in battle rating
  select r.*
  into v_room
  from public.battle_rooms r
  left join public.battle_stats bs on bs.user_id = r.host_user_id
  where r.mode = 'quick'
    and r.status = 'waiting'
    and r.guest_user_id is null
    and r.host_user_id <> v_user_id
    and r.created_at >= timezone('utc', now()) - interval '5 minutes'
  order by abs(coalesce(bs.battle_rating, 1000) - v_my_rating) asc, r.created_at asc
  limit 1
  for update skip locked;

  if found then
    update public.battle_rooms
    set
      guest_user_id = v_user_id,
      status = 'active',
      started_at = timezone('utc', now())
    where id = v_room.id
    returning * into v_room;

    select * into v_opponent from public.profiles where id = v_room.host_user_id;
    select coalesce(battle_rating, 1000) into v_opp_rating from public.battle_stats where user_id = v_room.host_user_id;

    return jsonb_build_object(
      'matched', true,
      'room_code', v_room.room_code,
      'challenge_id', v_room.challenge_id,
      'language', v_room.language,
      'difficulty', v_room.difficulty,
      'time_limit_seconds', v_room.time_limit_seconds,
      'status', v_room.status,
      'opponent_username', coalesce(v_opponent.username, 'hero'),
      'opponent_avatar', coalesce(v_opponent.avatar, 'cyber-knight'),
      'opponent_rating', v_opp_rating
    );
  end if;

  v_created := public.create_battle_room(
    'quick',
    p_challenge_id,
    p_language,
    p_difficulty,
    p_time_limit_seconds
  );

  return jsonb_build_object(
    'matched', false,
    'room_code', v_created ->> 'room_code',
    'challenge_id', v_created ->> 'challenge_id',
    'language', v_created ->> 'language',
    'difficulty', v_created ->> 'difficulty',
    'time_limit_seconds', (v_created ->> 'time_limit_seconds')::integer,
    'status', 'waiting'
  );
end;
$$;

revoke all on function public.matchmake_quick_battle(text, text, text, integer) from public, anon, authenticated;
grant execute on function public.matchmake_quick_battle(text, text, text, integer) to authenticated;

drop function if exists public.join_battle_room(text);

create or replace function public.join_battle_room(p_room_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_code text;
  v_room public.battle_rooms%rowtype;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  v_code := upper(trim(coalesce(p_room_code, '')));
  if length(v_code) < 4 then
    raise exception 'Enter a valid battle room code';
  end if;

  insert into public.battle_stats (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  select *
  into v_room
  from public.battle_rooms
  where room_code = v_code
  for update;

  if not found then
    raise exception 'Battle room not found';
  end if;

  if v_room.host_user_id = v_user_id or v_room.guest_user_id = v_user_id then
    return public.get_battle_room_state(v_room.room_code);
  end if;

  if v_room.status <> 'waiting' or v_room.guest_user_id is not null then
    raise exception 'Battle room is already active or closed';
  end if;

  update public.battle_rooms
  set
    guest_user_id = v_user_id,
    status = 'active',
    started_at = timezone('utc', now())
  where id = v_room.id;

  return public.get_battle_room_state(v_room.room_code);
end;
$$;

revoke all on function public.join_battle_room(text) from public, anon, authenticated;
grant execute on function public.join_battle_room(text) to authenticated;

drop function if exists public.get_battle_room_state(text);

create or replace function public.get_battle_room_state(p_room_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room public.battle_rooms%rowtype;
  v_host public.profiles%rowtype;
  v_guest public.profiles%rowtype;
  v_host_rating integer := 1000;
  v_guest_rating integer := 1000;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select *
  into v_room
  from public.battle_rooms
  where room_code = upper(trim(coalesce(p_room_code, '')));

  if not found then
    raise exception 'Battle room not found';
  end if;

  if v_room.host_user_id <> v_user_id and coalesce(v_room.guest_user_id, '00000000-0000-0000-0000-000000000000'::uuid) <> v_user_id then
    raise exception 'Unauthorized room access';
  end if;

  select * into v_host from public.profiles where id = v_room.host_user_id;
  select coalesce(battle_rating, 1000) into v_host_rating from public.battle_stats where user_id = v_room.host_user_id;

  if v_room.guest_user_id is not null then
    select * into v_guest from public.profiles where id = v_room.guest_user_id;
    select coalesce(battle_rating, 1000) into v_guest_rating from public.battle_stats where user_id = v_room.guest_user_id;
  end if;

  return jsonb_build_object(
    'id', v_room.id,
    'room_code', v_room.room_code,
    'mode', v_room.mode,
    'challenge_id', v_room.challenge_id,
    'language', v_room.language,
    'difficulty', v_room.difficulty,
    'time_limit_seconds', v_room.time_limit_seconds,
    'status', v_room.status,
    'started_at', v_room.started_at,
    'is_host', (v_room.host_user_id = v_user_id),
    'host', jsonb_build_object(
      'username', coalesce(v_host.username, 'host'),
      'avatar', coalesce(v_host.avatar, 'cyber-knight'),
      'battle_rating', v_host_rating,
      'submitted', v_room.host_submitted,
      'score', case when v_room.status = 'completed' or v_room.host_user_id = v_user_id then v_room.host_score else null end,
      'passed_tests', case when v_room.status = 'completed' or v_room.host_user_id = v_user_id then v_room.host_passed_tests else null end,
      'elapsed_seconds', v_room.host_elapsed_seconds
    ),
    'guest', case when v_room.guest_user_id is null then null else jsonb_build_object(
      'username', coalesce(v_guest.username, 'challenger'),
      'avatar', coalesce(v_guest.avatar, 'cyber-knight'),
      'battle_rating', v_guest_rating,
      'submitted', v_room.guest_submitted,
      'score', case when v_room.status = 'completed' or v_room.guest_user_id = v_user_id then v_room.guest_score else null end,
      'passed_tests', case when v_room.status = 'completed' or v_room.guest_user_id = v_user_id then v_room.guest_passed_tests else null end,
      'elapsed_seconds', v_room.guest_elapsed_seconds
    ) end,
    'winner_role', case
      when v_room.status <> 'completed' then null
      when v_room.winner_user_id is null then 'draw'
      when v_room.winner_user_id = v_room.host_user_id then 'host'
      else 'guest'
    end
  );
end;
$$;

revoke all on function public.get_battle_room_state(text) from public, anon, authenticated;
grant execute on function public.get_battle_room_state(text) to authenticated;

drop function if exists public.cancel_battle_room(text);

create or replace function public.cancel_battle_room(p_room_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  update public.battle_rooms
  set status = 'cancelled'
  where room_code = upper(trim(coalesce(p_room_code, '')))
    and host_user_id = v_user_id
    and status = 'waiting';

  return found;
end;
$$;

revoke all on function public.cancel_battle_room(text) from public, anon, authenticated;
grant execute on function public.cancel_battle_room(text) to authenticated;

-- Record solo practice or practice-demo battle cleanly & idempotently
drop function if exists public.record_solo_battle_result(text, text, text, text, text, integer, integer, integer, integer);

create or replace function public.record_solo_battle_result(
  p_session_token text,
  p_mode text,
  p_challenge_id text,
  p_language text,
  p_opponent_label text,
  p_user_score integer,
  p_passed_tests integer,
  p_total_tests integer,
  p_elapsed_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_inserted integer := 0;
  v_xp_award integer := 0;
  v_stats public.battle_stats%rowtype;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_mode not in ('practice', 'quick_demo') then
    raise exception 'Invalid solo battle mode';
  end if;

  insert into public.battle_stats (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  v_xp_award := greatest(10, least(160, round(coalesce(p_user_score, 0) * 0.4)::integer));

  insert into public.battle_matches (
    session_token,
    user_id,
    mode,
    challenge_id,
    language,
    opponent_label,
    outcome,
    user_score,
    opponent_score,
    passed_tests,
    total_tests,
    elapsed_seconds,
    battle_xp_awarded,
    rating_delta
  )
  values (
    trim(p_session_token),
    v_user_id,
    p_mode,
    trim(p_challenge_id),
    trim(p_language),
    trim(p_opponent_label),
    'completed',
    greatest(0, p_user_score),
    null,
    greatest(0, p_passed_tests),
    greatest(1, p_total_tests),
    greatest(0, p_elapsed_seconds),
    v_xp_award,
    0
  )
  on conflict (user_id, session_token) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    update public.battle_stats
    set
      battle_xp = battle_xp + v_xp_award,
      updated_at = timezone('utc', now())
    where user_id = v_user_id
    returning * into v_stats;
  else
    v_xp_award := 0;
    select * into v_stats from public.battle_stats where user_id = v_user_id;
  end if;

  return jsonb_build_object(
    'duplicate', (v_inserted = 0),
    'battle_xp_awarded', v_xp_award,
    'rating_delta', 0,
    'battle_rating', v_stats.battle_rating,
    'total_battle_xp', v_stats.battle_xp
  );
end;
$$;

revoke all on function public.record_solo_battle_result(text, text, text, text, text, integer, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.record_solo_battle_result(text, text, text, text, text, integer, integer, integer, integer) to authenticated;

-- Submit & settle competitive 2-player battle room submission idempotently
drop function if exists public.submit_battle_room_result(text, integer, integer, integer, integer);

create or replace function public.submit_battle_room_result(
  p_room_code text,
  p_score integer,
  p_passed_tests integer,
  p_total_tests integer,
  p_elapsed_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_room public.battle_rooms%rowtype;
  v_is_host boolean;
  v_host_profile public.profiles%rowtype;
  v_guest_profile public.profiles%rowtype;
  v_winner uuid := null;
  v_host_delta integer := 0;
  v_guest_delta integer := 0;
  v_host_xp integer := 0;
  v_guest_xp integer := 0;
  v_settled_now boolean := false;
  v_my_stats public.battle_stats%rowtype;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select *
  into v_room
  from public.battle_rooms
  where room_code = upper(trim(coalesce(p_room_code, '')))
  for update;

  if not found then
    raise exception 'Battle room not found';
  end if;

  v_is_host := (v_room.host_user_id = v_user_id);
  if not v_is_host and v_room.guest_user_id <> v_user_id then
    raise exception 'Unauthorized battle room submission';
  end if;

  if v_room.status = 'cancelled' then
    raise exception 'Battle room was cancelled';
  end if;

  -- Record caller's submission once (prevents duplicate submissions overwriting score)
  if v_is_host and not v_room.host_submitted then
    update public.battle_rooms
    set
      host_submitted = true,
      host_score = greatest(0, p_score),
      host_passed_tests = greatest(0, p_passed_tests),
      host_elapsed_seconds = greatest(0, p_elapsed_seconds)
    where id = v_room.id
    returning * into v_room;
  elsif (not v_is_host) and not v_room.guest_submitted then
    update public.battle_rooms
    set
      guest_submitted = true,
      guest_score = greatest(0, p_score),
      guest_passed_tests = greatest(0, p_passed_tests),
      guest_elapsed_seconds = greatest(0, p_elapsed_seconds)
    where id = v_room.id
    returning * into v_room;
  end if;

  -- Also mark opponent timed out cleanly if battle clock expired after caller submitted
  if v_room.status = 'active'
     and v_room.started_at is not null
     and timezone('utc', now()) >= (v_room.started_at + make_interval(secs => v_room.time_limit_seconds + 2)) then
    if v_room.host_submitted and not v_room.guest_submitted then
      update public.battle_rooms
      set
        guest_submitted = true,
        guest_score = 0,
        guest_passed_tests = 0,
        guest_elapsed_seconds = v_room.time_limit_seconds
      where id = v_room.id
      returning * into v_room;
    elsif v_room.guest_submitted and not v_room.host_submitted then
      update public.battle_rooms
      set
        host_submitted = true,
        host_score = 0,
        host_passed_tests = 0,
        host_elapsed_seconds = v_room.time_limit_seconds
      where id = v_room.id
      returning * into v_room;
    end if;
  end if;

  -- Settle battle atomically if both participants have submitted and rewards not yet applied
  if v_room.host_submitted and v_room.guest_submitted and not v_room.rewards_applied and v_room.guest_user_id is not null then
    v_settled_now := true;
    if v_room.host_score > v_room.guest_score then
      v_winner := v_room.host_user_id;
    elsif v_room.guest_score > v_room.host_score then
      v_winner := v_room.guest_user_id;
    elsif coalesce(v_room.host_elapsed_seconds, 9999) < coalesce(v_room.guest_elapsed_seconds, 9999) then
      v_winner := v_room.host_user_id;
    elsif coalesce(v_room.guest_elapsed_seconds, 9999) < coalesce(v_room.host_elapsed_seconds, 9999) then
      v_winner := v_room.guest_user_id;
    else
      v_winner := null;
    end if;

    if v_winner = v_room.host_user_id then
      v_host_delta := 25;
      v_guest_delta := -15;
      v_host_xp := 120;
      v_guest_xp := 40;
    elsif v_winner = v_room.guest_user_id then
      v_host_delta := -15;
      v_guest_delta := 25;
      v_host_xp := 40;
      v_guest_xp := 120;
    else
      v_host_delta := 5;
      v_guest_delta := 5;
      v_host_xp := 70;
      v_guest_xp := 70;
    end if;

    update public.battle_rooms
    set
      status = 'completed',
      winner_user_id = v_winner,
      rewards_applied = true,
      completed_at = timezone('utc', now())
    where id = v_room.id;

    insert into public.battle_stats (user_id) values (v_room.host_user_id) on conflict (user_id) do nothing;
    insert into public.battle_stats (user_id) values (v_room.guest_user_id) on conflict (user_id) do nothing;

    update public.battle_stats
    set
      battle_rating = greatest(100, battle_rating + v_host_delta),
      battles_played = battles_played + 1,
      wins = wins + case when v_winner = v_room.host_user_id then 1 else 0 end,
      losses = losses + case when v_winner = v_room.guest_user_id then 1 else 0 end,
      draws = draws + case when v_winner is null then 1 else 0 end,
      current_win_streak = case
        when v_winner = v_room.host_user_id then current_win_streak + 1
        when v_winner is null then current_win_streak
        else 0
      end,
      best_win_streak = greatest(
        best_win_streak,
        case when v_winner = v_room.host_user_id then current_win_streak + 1 else best_win_streak end
      ),
      battle_xp = battle_xp + v_host_xp,
      updated_at = timezone('utc', now())
    where user_id = v_room.host_user_id;

    update public.battle_stats
    set
      battle_rating = greatest(100, battle_rating + v_guest_delta),
      battles_played = battles_played + 1,
      wins = wins + case when v_winner = v_room.guest_user_id then 1 else 0 end,
      losses = losses + case when v_winner = v_room.host_user_id then 1 else 0 end,
      draws = draws + case when v_winner is null then 1 else 0 end,
      current_win_streak = case
        when v_winner = v_room.guest_user_id then current_win_streak + 1
        when v_winner is null then current_win_streak
        else 0
      end,
      best_win_streak = greatest(
        best_win_streak,
        case when v_winner = v_room.guest_user_id then current_win_streak + 1 else best_win_streak end
      ),
      battle_xp = battle_xp + v_guest_xp,
      updated_at = timezone('utc', now())
    where user_id = v_room.guest_user_id;

    select * into v_host_profile from public.profiles where id = v_room.host_user_id;
    select * into v_guest_profile from public.profiles where id = v_room.guest_user_id;

    insert into public.battle_matches (
      room_id, session_token, user_id, mode, challenge_id, language, opponent_label,
      outcome, user_score, opponent_score, passed_tests, total_tests, elapsed_seconds,
      battle_xp_awarded, rating_delta
    ) values (
      v_room.id,
      'room_' || v_room.id::text,
      v_room.host_user_id,
      v_room.mode,
      v_room.challenge_id,
      v_room.language,
      '@' || coalesce(v_guest_profile.username, 'opponent'),
      case when v_winner = v_room.host_user_id then 'win' when v_winner = v_room.guest_user_id then 'loss' else 'draw' end,
      v_room.host_score,
      v_room.guest_score,
      v_room.host_passed_tests,
      greatest(1, p_total_tests),
      coalesce(v_room.host_elapsed_seconds, 0),
      v_host_xp,
      v_host_delta
    )
    on conflict (user_id, session_token) do nothing;

    insert into public.battle_matches (
      room_id, session_token, user_id, mode, challenge_id, language, opponent_label,
      outcome, user_score, opponent_score, passed_tests, total_tests, elapsed_seconds,
      battle_xp_awarded, rating_delta
    ) values (
      v_room.id,
      'room_' || v_room.id::text,
      v_room.guest_user_id,
      v_room.mode,
      v_room.challenge_id,
      v_room.language,
      '@' || coalesce(v_host_profile.username, 'host'),
      case when v_winner = v_room.guest_user_id then 'win' when v_winner = v_room.host_user_id then 'loss' else 'draw' end,
      v_room.guest_score,
      v_room.host_score,
      v_room.guest_passed_tests,
      greatest(1, p_total_tests),
      coalesce(v_room.guest_elapsed_seconds, 0),
      v_guest_xp,
      v_guest_delta
    )
    on conflict (user_id, session_token) do nothing;
  end if;

  select * into v_my_stats from public.battle_stats where user_id = v_user_id;

  return jsonb_build_object(
    'room', public.get_battle_room_state(v_room.room_code),
    'battle_rating', coalesce(v_my_stats.battle_rating, 1000),
    'battle_xp', coalesce(v_my_stats.battle_xp, 0),
    'settled_now', v_settled_now,
    'rating_delta', case
      when not v_settled_now then 0
      when v_winner is null then 5
      when v_winner = v_user_id then 25
      else -15
    end,
    'xp_earned', case
      when not v_settled_now then 0
      when v_winner is null then 70
      when v_winner = v_user_id then 120
      else 40
    end
  );
end;
$$;

revoke all on function public.submit_battle_room_result(text, integer, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.submit_battle_room_result(text, integer, integer, integer, integer) to authenticated;

-- ============================================================================
-- 6. Self-Service Account Deletion RPC (deletes authenticated user's auth record)
-- ============================================================================
drop function if exists public.delete_my_account();

create or replace function public.delete_my_account()
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  delete from auth.users where id = v_user_id;
  return found;
end;
$$;

revoke all on function public.delete_my_account() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;
