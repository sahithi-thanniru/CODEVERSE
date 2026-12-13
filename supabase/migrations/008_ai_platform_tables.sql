-- CODEVERSE AI Platform (Phases 4 & 7): Question Review Queue & Adaptive Boss Attempts
-- Run this script in the Supabase SQL Editor AFTER 001, 002, 004, and 007.
-- Idempotent and non-destructive: keeps permanent curriculum immutable, keeps
-- profiles.xp / coins / stars & battle_stats isolated, and enforces strict RLS.

-- ============================================================================
-- 1. AI Generated Question Drafts Review Queue (never auto-publishes)
-- ============================================================================
create table if not exists public.ai_generated_questions (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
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
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  question_type text not null check (
    question_type in (
      'multiple_choice',
      'predict_output',
      'find_error',
      'complete_code',
      'coding_challenge'
    )
  ),
  category text not null,
  topic text not null,
  source text not null check (source in ('live-ai', 'curriculum-template')),
  review_status text not null default 'pending_review'
    check (review_status in ('pending_review', 'approved', 'rejected')),
  question_payload jsonb not null,
  validation_report jsonb not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists ai_generated_questions_owner_idx
  on public.ai_generated_questions (created_by, created_at desc);

alter table public.ai_generated_questions enable row level security;

revoke all on table public.ai_generated_questions from public, anon, authenticated;
grant select, insert on table public.ai_generated_questions to authenticated;

drop policy if exists "Users can read own question drafts" on public.ai_generated_questions;
create policy "Users can read own question drafts"
  on public.ai_generated_questions
  for select
  to authenticated
  using (auth.uid() = created_by);

drop policy if exists "Users can insert pending review drafts" on public.ai_generated_questions;
create policy "Users can insert pending review drafts"
  on public.ai_generated_questions
  for insert
  to authenticated
  with check (
    auth.uid() = created_by
    and review_status = 'pending_review'
  );

-- ============================================================================
-- 2. Adaptive Boss Challenge Attempts (separate from level XP & Battle rating)
-- ============================================================================
create table if not exists public.adaptive_boss_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  challenge_run_id text not null,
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
  focus_mode text not null check (focus_mode in ('weak_topics', 'language_mastery', 'mixed_concepts')),
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  concepts_tested text[] not null default '{}',
  passed boolean not null,
  score integer not null check (score between 0 and 100),
  hints_used integer not null default 0 check (hints_used between 0 and 3),
  elapsed_seconds integer not null default 0 check (elapsed_seconds >= 0 and elapsed_seconds <= 3600),
  performance_summary text not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, challenge_run_id)
);

create index if not exists adaptive_boss_attempts_user_idx
  on public.adaptive_boss_attempts (user_id, created_at desc);

alter table public.adaptive_boss_attempts enable row level security;

revoke all on table public.adaptive_boss_attempts from public, anon, authenticated;
grant select, insert on table public.adaptive_boss_attempts to authenticated;

drop policy if exists "Users can read own adaptive boss attempts" on public.adaptive_boss_attempts;
create policy "Users can read own adaptive boss attempts"
  on public.adaptive_boss_attempts
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own adaptive boss attempts" on public.adaptive_boss_attempts;
create policy "Users can insert own adaptive boss attempts"
  on public.adaptive_boss_attempts
  for insert
  to authenticated
  with check (auth.uid() = user_id);
