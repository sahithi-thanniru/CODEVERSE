-- CODEVERSE Milestone 8: 20-Character Avatar Collection & Secure Coin Unlocking
-- Run this script in the Supabase SQL Editor AFTER 001, 002, 004, and 005.
-- Idempotent and non-destructive: preserves existing selected avatars, legacy IDs,
-- profiles, XP, coins, and stars.

-- ============================================================================
-- 1. Track unlocked avatars securely on public.profiles
-- ============================================================================
alter table public.profiles
  add column if not exists unlocked_avatars text[] not null default array[
    'neon-knight',
    'cyber-ninja',
    'hacker-pro',
    'robot-boy',
    'robot-girl',
    'fox-companion'
  ];

-- Preserve every existing user's currently equipped avatar (and free starters)
update public.profiles
set unlocked_avatars = (
  select array_agg(distinct elem)
  from unnest(
    coalesce(unlocked_avatars, '{}'::text[])
    || array[
      'neon-knight',
      'cyber-ninja',
      'hacker-pro',
      'robot-boy',
      'robot-girl',
      'fox-companion'
    ]
    || case
         when avatar is not null and length(trim(avatar)) > 0 then array[
           case avatar
             when 'cyber-knight' then 'neon-knight'
             when 'neon-mage' then 'tech-wizard'
             when 'syntax-rogue' then 'cyber-ninja'
             when 'pixel-ranger' then 'cyberpunk-girl'
             when 'byte-sentinel' then 'robo-hacker'
             when 'void-architect' then 'shadow-warrior'
             when 'quantum-valkyrie' then 'ice-mage'
             when 'apex-overlord' then 'golden-champion'
             else avatar
           end
         ]
         else '{}'::text[]
       end
  ) as elem
);

-- Keep unlocked_avatars protected from direct client array edits
revoke update on public.profiles from authenticated;
grant update (
  full_name,
  username,
  avatar,
  preferred_languages,
  experience_level,
  onboarding_completed
) on public.profiles to authenticated;

-- Extend reward protection trigger so direct writes to unlocked_avatars are also blocked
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
      new.unlocked_avatars := array[
        'neon-knight',
        'cyber-ninja',
        'hacker-pro',
        'robot-boy',
        'robot-girl',
        'fox-companion'
      ];
    elsif tg_op = 'UPDATE' then
      if new.xp is distinct from old.xp
         or new.coins is distinct from old.coins
         or new.stars is distinct from old.stars
         or new.current_level is distinct from old.current_level
         or new.unlocked_avatars is distinct from old.unlocked_avatars then
        raise exception 'Direct modification of xp, coins, stars, current_level, or unlocked_avatars is forbidden'
          using errcode = '42501';
      end if;
    end if;
  end if;

  return new;
end;
$$;

-- ============================================================================
-- 2. Authoritative Coin-Based Character Unlock RPC (never trusts client price)
-- ============================================================================
drop function if exists public.unlock_character_avatar(text);

create or replace function public.unlock_character_avatar(
  p_avatar_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_canonical_id text;
  v_cost integer;
  v_profile public.profiles%rowtype;
  v_unlocked text[];
  v_new_coins integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  v_canonical_id := case trim(coalesce(p_avatar_id, ''))
    when 'cyber-knight' then 'neon-knight'
    when 'neon-mage' then 'tech-wizard'
    when 'syntax-rogue' then 'cyber-ninja'
    when 'pixel-ranger' then 'cyberpunk-girl'
    when 'byte-sentinel' then 'robo-hacker'
    when 'void-architect' then 'shadow-warrior'
    when 'quantum-valkyrie' then 'ice-mage'
    when 'apex-overlord' then 'golden-champion'
    else trim(coalesce(p_avatar_id, ''))
  end;

  v_cost := case v_canonical_id
    -- Common (Free)
    when 'neon-knight' then 0
    when 'cyber-ninja' then 0
    when 'hacker-pro' then 0
    when 'robot-boy' then 0
    when 'robot-girl' then 0
    when 'fox-companion' then 0
    -- Rare
    when 'robo-hacker' then 150
    when 'cyberpunk-boy' then 200
    when 'cyberpunk-girl' then 200
    when 'space-explorer' then 250
    when 'fantasy-elf' then 300
    -- Epic
    when 'samurai-coder' then 450
    when 'tech-wizard' then 500
    when 'ice-mage' then 600
    when 'fire-mage' then 600
    when 'alien-explorer' then 700
    -- Legendary
    when 'superhero-coder' then 1000
    when 'shadow-warrior' then 1250
    when 'dragon-guardian' then 1500
    when 'golden-champion' then 2500
    else null
  end;

  if v_cost is null then
    raise exception 'Unknown character avatar';
  end if;

  select *
  into v_profile
  from public.profiles
  where id = v_user_id
  for update;

  if not found then
    raise exception 'User profile not found';
  end if;

  v_unlocked := coalesce(v_profile.unlocked_avatars, array[
    'neon-knight',
    'cyber-ninja',
    'hacker-pro',
    'robot-boy',
    'robot-girl',
    'fox-companion'
  ]);

  -- Already unlocked or free: equip cleanly without charging coins (prevents duplicate purchases)
  if v_cost = 0 or v_canonical_id = any(v_unlocked) then
    if not (v_canonical_id = any(v_unlocked)) then
      v_unlocked := array_append(v_unlocked, v_canonical_id);
      perform set_config('codeverse.allow_reward_write', 'on', true);
      update public.profiles
      set
        unlocked_avatars = v_unlocked,
        avatar = v_canonical_id,
        updated_at = timezone('utc', now())
      where id = v_user_id;
      perform set_config('codeverse.allow_reward_write', 'off', true);
    else
      update public.profiles
      set
        avatar = v_canonical_id,
        updated_at = timezone('utc', now())
      where id = v_user_id;
    end if;

    return jsonb_build_object(
      'already_unlocked', true,
      'cost_paid', 0,
      'avatar', v_canonical_id,
      'unlocked_avatars', v_unlocked,
      'remaining_coins', v_profile.coins
    );
  end if;

  -- Paid unlock: verify server-side coin balance strictly
  if v_profile.coins < v_cost then
    raise exception 'Insufficient coins: need % Coins to unlock this character', v_cost;
  end if;

  v_new_coins := v_profile.coins - v_cost;
  v_unlocked := array_append(v_unlocked, v_canonical_id);

  perform set_config('codeverse.allow_reward_write', 'on', true);

  update public.profiles
  set
    coins = v_new_coins,
    unlocked_avatars = v_unlocked,
    avatar = v_canonical_id,
    updated_at = timezone('utc', now())
  where id = v_user_id;

  perform set_config('codeverse.allow_reward_write', 'off', true);

  return jsonb_build_object(
    'already_unlocked', false,
    'cost_paid', v_cost,
    'avatar', v_canonical_id,
    'unlocked_avatars', v_unlocked,
    'remaining_coins', v_new_coins
  );
end;
$$;

revoke all on function public.unlock_character_avatar(text) from public, anon, authenticated;
grant execute on function public.unlock_character_avatar(text) to authenticated;

-- ============================================================================
-- 3. Equip Already-Unlocked Avatar RPC
-- ============================================================================
drop function if exists public.equip_character_avatar(text);

create or replace function public.equip_character_avatar(
  p_avatar_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
  v_canonical_id text;
  v_profile public.profiles%rowtype;
  v_free boolean;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  v_canonical_id := case trim(coalesce(p_avatar_id, ''))
    when 'cyber-knight' then 'neon-knight'
    when 'neon-mage' then 'tech-wizard'
    when 'syntax-rogue' then 'cyber-ninja'
    when 'pixel-ranger' then 'cyberpunk-girl'
    when 'byte-sentinel' then 'robo-hacker'
    when 'void-architect' then 'shadow-warrior'
    when 'quantum-valkyrie' then 'ice-mage'
    when 'apex-overlord' then 'golden-champion'
    else trim(coalesce(p_avatar_id, ''))
  end;

  v_free := v_canonical_id in (
    'neon-knight', 'cyber-ninja', 'hacker-pro', 'robot-boy', 'robot-girl', 'fox-companion'
  );

  select *
  into v_profile
  from public.profiles
  where id = v_user_id
  for update;

  if not found then
    raise exception 'User profile not found';
  end if;

  if not v_free and not (v_canonical_id = any(coalesce(v_profile.unlocked_avatars, '{}'))) then
    raise exception 'Unlock this character with Coins before equipping';
  end if;

  update public.profiles
  set
    avatar = v_canonical_id,
    updated_at = timezone('utc', now())
  where id = v_user_id;

  return jsonb_build_object(
    'avatar', v_canonical_id,
    'unlocked_avatars', coalesce(v_profile.unlocked_avatars, '{}')
  );
end;
$$;

revoke all on function public.equip_character_avatar(text) from public, anon, authenticated;
grant execute on function public.equip_character_avatar(text) to authenticated;
