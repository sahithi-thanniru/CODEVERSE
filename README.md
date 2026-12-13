# CODEVERSE

**CODEVERSE** is an AI-powered, gamified coding education platform built with Next.js 16, TypeScript, Tailwind CSS, Framer Motion, and Supabase. Learners explore coding worlds, solve interactive programming missions with animated visual explanations, compete in Coding Battles, unlock & evolve 20 gaming avatars, and receive adaptive guidance from an AI Personal Tutor.

---

## Key Features

- **26 Coding Worlds Across 5 Realms**: Python, C, C++, Java, JavaScript, HTML, CSS, Responsive Web Design, React, Node.js, TypeScript, SQL, MySQL, PostgreSQL, MongoDB, DSA, OOP, Problem Solving, Git & GitHub, AI, Machine Learning, Data Science, NumPy, Pandas, plus Web Development & AI/ML tracks.
- **Unified Progression Architecture**: Beginner, Intermediate, and Advanced stages with placement calibration, chapter checkpoints, stage boss battles, and visual animated concept diagrams.
- **Interactive Mission Engine & Safe Verification**: Multiple-choice, Predict the Output, Find the Error, Complete Code, and Coding Challenge formats backed by non-`eval` server validation and deterministic test-case feedback.
- **Gamification & Progression Security**:
  - Server-authoritative XP, Coins, Stars, and Level Unlocks protected by Supabase Row Level Security (RLS) and `SECURITY DEFINER` RPCs.
  - Star, XP, and Coin collection celebration overlays.
  - Global Leaderboard (`get_leaderboard`) with podium spotlight and active streak calculations.
- **20-Character Collection & 5-Stage Character Evolution**:
  - Common, Rare, Epic, and Legendary avatars unlocked cleanly via server-verified coins.
  - Automatic 5-stage visual evolution (`Rookie` → `Skilled` → `Elite` → `Master` → `Legendary`) based strictly on completed learning levels.
- **Coding Battle Arena (`/battle`)**: Quick Matchmaking, Private Friend Rooms (unique room codes), Practice Mode, live countdowns, and separate competitive ratings/history.
- **AI Adaptive Learning Platform (`/ai-tutor` & Dashboard Insights)**:
  - **Learning Intelligence Engine**: Tracks concept mastery, accuracy trends, solve times, mistake streaks, and learning consistency.
  - **Adaptive Engine**: Adjusts difficulty gradually and surfaces revision queues & prerequisite links without locking curriculum access.
  - **AI Personal Tutor (`/ai-tutor`)**: Curriculum-grounded concept explanations, static debugging, Socratic hints, real-world examples, and understanding checks.
  - **AI Question Lab & Safe Validator**: Validates generated candidate questions against curriculum duplicates, ambiguity, and safe evaluator rules into a review queue.
  - **AI Coding Mentor inside `CodeEditor`**: Explains code, spots syntax/logic bugs, estimates complexity, and offers hints without altering editor code.
  - **Adaptive Boss Challenges**: Tailors weak-topic, language, or mixed-concept bosses with post-challenge analytics.
  - **Server-Side AI Provider Abstraction**: Supports NVIDIA NIM, Gemini, OpenAI, or Anthropic server-side with automatic curriculum-grounded deterministic fallbacks.

---

## Technology Stack

- **Framework**: Next.js 16 (App Router, Turbopack, Cache Components)
- **Language & Styling**: TypeScript, React 19, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Backend & Auth**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`, PostgreSQL, RLS, `SECURITY DEFINER` RPCs)
- **AI Integration**: Server-only HTTP provider abstraction (`src/lib/ai/ai-provider.ts`)
- **Analytics (Optional)**: Google Analytics 4 via `@next/third-parties/google`

---

## Local Installation

### 1. Prerequisites

- Node.js 20+ and `npm`
- A Supabase project ([supabase.com](https://supabase.com))

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your own credentials (never commit `.env.local`).

### 4. Execute Supabase Database Migrations

Open your Supabase project's **SQL Editor** and run the numbered migrations in order:

1. `supabase/migrations/001_create_profiles.sql`
2. `supabase/migrations/002_create_world_progress.sql`
3. `supabase/migrations/003_scalable_curriculum_architecture.sql` *(optional if running `004`, safe in sequence)*
4. `supabase/migrations/004_leaderboard_and_curriculum_upgrade.sql`
5. `supabase/migrations/005_coding_battle_and_settings.sql`
6. `supabase/migrations/006_avatar_unlock_system.sql`
7. `supabase/migrations/007_ai_learning_intelligence.sql`
8. `supabase/migrations/008_ai_platform_tables.sql`

In **Supabase Auth → URL Configuration**, add your local & production callback URLs (for example `http://localhost:3000/auth/callback`).

### 5. Run Locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

All variable templates are listed in `.env.example`.

| Variable | Scope | Required | Example / Placeholder | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Client/Server | Yes | `https://your-project-ref.supabase.co` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Client/Server | Yes | `your-supabase-publishable-key` | Supabase publishable/anon key (protected by RLS) |
| `AI_PROVIDER` | Server-only | No | `nvidia` \| `gemini` \| `openai` \| `anthropic` \| `auto` | Selects preferred AI provider |
| `NVIDIA_API_KEY` | Server-only | No | `your-nvidia-api-key` | NVIDIA NIM API credential (falls back deterministically if unset) |
| `NVIDIA_MODEL` | Server-only | No | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` | Model identifier for NVIDIA NIM |
| `GEMINI_API_KEY` | Server-only | No | `your-gemini-api-key` | Optional Gemini API key |
| `OPENAI_API_KEY` | Server-only | No | `your-openai-api-key` | Optional OpenAI API key |
| `ANTHROPIC_API_KEY` | Server-only | No | `your-anthropic-api-key` | Optional Anthropic API key |
| `NEXT_PUBLIC_GA_ID` | Public Client | No | `G-XXXXXXXXXX` | Optional Google Analytics 4 Measurement ID |

> **Security Note**: Never prefix AI API keys or Supabase service-role secrets with `NEXT_PUBLIC_`. CODEVERSE performs all AI requests strictly in Next.js server modules (`src/lib/ai/ai-provider.ts`) and relies on Supabase RLS rather than exposing service-role credentials.

---

## Scripts

```bash
npm run dev     # Start local Next.js development server
npm run lint    # Run ESLint checks
npm run build   # Build optimized production bundle
npm run start   # Start production server
```

TypeScript verification:

```bash
npx tsc --noEmit
```

---

## Deployment Instructions

1. Ensure all Supabase migrations `001` through `008` are applied to your production Supabase database.
2. In **Supabase Authentication → URL Configuration**, set your production **Site URL** and add `https://your-domain.com/auth/callback` to **Redirect URLs**.
3. Configure environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, optional server-side AI credentials, and optional `NEXT_PUBLIC_GA_ID`) in your hosting provider's dashboard (e.g., Vercel or Node host).
4. Keep `NEXT_PUBLIC_GA_ID` connected to a GA4 Web Stream with **Enhanced Measurement (Page changes based on browser history events)** enabled so SPA App Router route changes record privacy-safe page views automatically without tracking sensitive user inputs.
5. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` cleanly prior to deploying.
