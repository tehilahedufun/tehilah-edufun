# Tehilah EduFun v2 (`app/`)

**Tagline:** *Where Learning Becomes an Adventure!* • *Learn • Play • Explore • Grow*

A responsive, child-centred educational platform for children aged **3–10**, supporting both the **Nigerian** and **British** curricula, featuring our original mascot **TEE**, a 3-stage **Lesson → Test Assessment → Age-Appropriate Playtime Reward** loop, **16 interactive Play Zone games**, **Common Entrance Mock Exams with Answer Guides**, **Story Corner**, **Trace & Write** (with **Cursive** and **Open 4** guides), **Music & Lullabies**, **Ask & Answer** across 10 categories, **Parent Accounts & Progress Reports**, **₦6,000 + USD equivalent Membership**, and a private **Owner-Only Teacher Studio**.

> **Note:** The original static GitHub Pages prototype in the repository root (`../index.html`) is completely preserved and untouched.

---

## Quick Start (Local Development)

```bash
cd app
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Run Automated Tests & Production Build

```bash
npm test
npm run build
npm run preview
```

---

## Demo Mode vs Production Cloud Mode (Supabase)

Out of the box (without `.env.local`), the app runs in a clearly labelled **Local Demo Mode** backed by browser `localStorage`. Any child profiles, progress, or content you create in Teacher Studio update live immediately in your browser.

> **Important:** Local Demo Mode is for testing and previewing only — it is **not** production authentication or cloud storage.

### Connecting Supabase for Production

1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and execute the full migration in:
   - `supabase/migrations/001_initial_schema.sql`
3. Copy `.env.example` to `.env.local` and fill in your **Project URL** and **Anon Key** (never commit `.env.local` or your `service_role` key):
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   VITE_SUBSCRIPTION_PRICE_NGN=6000
   VITE_NGN_PER_USD=1500
   ```
4. Register your founder email once through the Parent Sign Up screen, then grant **owner-only** privileges in Supabase SQL Editor (there is intentionally **no** public admin registration):
   ```sql
   insert into public.admin_users (user_id, role)
   values ('<YOUR_AUTH_USER_UUID>', 'owner');
   ```
5. Create a Supabase Storage bucket named `learning-media` for uploading images, audio tracks, and video lessons from Teacher Studio.
6. Connect Paystack (NGN ₦6,000) and/or Stripe/Flutterwave (USD equivalent) server-side webhooks to update `public.subscriptions` and `public.profiles.subscription_status`.

---

## Architecture Overview

- `src/types/models.ts` — Core domain models for curricula, lessons, 16 game types, stories, music, tracing, parent/child accounts, and Teacher Studio.
- `src/data/` — Original seed content across all 3 age bands (`seedLessons.ts`, `seedPlayZone.ts`, `seedStoriesAndMusic.ts`, `seedAskAnswer.ts`, `curriculumMeta.ts`).
- `src/services/` — `supabaseClient.ts`, `speechService.ts` (Web Speech API read-aloud), `melodyPlayer.ts` (Web Audio API lullaby & rhyme synth).
- `src/context/AppContext.tsx` — Unified state layer supporting live Teacher Studio edits, parent/child profiles, progress, stars, badges, and accessibility preferences.
- `src/components/` — Modular feature screens:
  - `worlds/` (`ChildHomeView`, `LearningWorldView` with Common Entrance Prep, `RewardsView`)
  - `playtime/PlaytimeRewardArena.tsx` (Ages 3–5 Drawing & Guessing, Ages 6–8 Car Racing & TEE Dress-Up, Ages 9–10 Mini Chess & Word Tiles)
  - `playzone/PlayZoneView.tsx` (All 16 interactive Play Zone games)
  - `stories/StoryCornerView.tsx`, `tracing/TraceWriteView.tsx`, `music/MusicLullabiesView.tsx`, `ask/AskAnswerView.tsx`
  - `parent/ParentPortalView.tsx`, `pricing/PricingView.tsx`, `teacher/TeacherStudioView.tsx`
- `supabase/migrations/001_initial_schema.sql` — PostgreSQL tables + strict Row Level Security policies.
