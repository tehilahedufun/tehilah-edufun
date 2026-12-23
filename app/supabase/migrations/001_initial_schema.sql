-- ============================================================================
-- TEHILAH EDUFUN — Production PostgreSQL Schema & Row Level Security (Supabase)
-- ============================================================================
-- Run this migration in your Supabase SQL Editor.
-- Security design:
--   1. Parents only read/write their own account, their own child_profiles,
--      and activity_progress for their own children.
--   2. Administrator (Teacher Studio) access is restricted to the private
--      `admin_users` table (seeded manually by the founder via SQL Editor).
--      NEVER allow public signup or profile edits to grant admin privileges.
--   3. Children/Parents can only read `learning_content` where status='published'.
--   4. No public child profiles, no open chat, no public leaderboards.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Parent / User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  subscription_status text not null default 'trial' check (subscription_status in ('trial', 'active', 'inactive')),
  subscription_price_ngn integer not null default 6000,
  plan_currency text not null default 'NGN' check (plan_currency in ('NGN', 'USD')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Private Owner/Administrator Table (NO public INSERT/UPDATE policy!)
-- Seed your single owner account manually in the SQL Editor after signing up:
--   insert into public.admin_users (user_id, role) values ('<YOUR_AUTH_UID>', 'owner');
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role = 'owner'),
  created_at timestamptz not null default now()
);

-- Helper function: securely verify owner status in RLS policies
create or replace function public.is_owner()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid() and role = 'owner'
  );
$$;

-- 3. Child Profiles (minimal privacy-first data: nickname + age band)
create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 32),
  avatar_emoji text not null default '🦁',
  age_band text not null check (age_band in ('3-5', '6-8', '9-10')),
  curriculum text not null default 'both' check (curriculum in ('nigerian', 'british', 'both')),
  class_level text not null default 'Nursery 1',
  stars integer not null default 0 check (stars >= 0),
  unlocked_badge_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 4. Curriculum Taxonomy
create table if not exists public.curricula (
  id text primary key, -- 'nigerian' | 'british'
  name text not null,
  class_levels text[] not null,
  terms text[] not null default '{}'
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  emoji text not null default '📚',
  age_bands text[] not null default '{3-5,6-8,9-10}',
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  name text not null,
  curriculum text not null default 'both' check (curriculum in ('nigerian', 'british', 'both')),
  age_band text not null check (age_band in ('3-5', '6-8', '9-10')),
  learning_objective text not null default ''
);

-- 5. Unified Learning Content (managed exclusively in Teacher Studio)
create table if not exists public.learning_content (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  emoji text not null default '⭐',
  content_type text not null,
  curriculum text not null default 'both' check (curriculum in ('nigerian', 'british', 'both')),
  age_bands text[] not null,
  class_levels text[] not null default '{}',
  term text default 'All Terms',
  subject text not null,
  topic text not null,
  subtopic text,
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'developing', 'confident', 'challenge')),
  learning_objective text not null default '',
  instructions text not null default '',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  image_url text,
  alt_text text,
  audio_url text,
  video_url text,
  transcript text,
  rights_note text,
  payload jsonb not null default '{}'::jsonb, -- lessons, questions, stories, tracing, audio notes, etc.
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Media Assets Registry (images, audio, video lessons)
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  content_id uuid references public.learning_content(id) on delete set null,
  file_name text not null,
  media_type text not null check (media_type in ('image', 'audio', 'video')),
  storage_path text not null,
  alt_text text,
  transcript text,
  rights_source text not null default 'Original Tehilah EduFun content',
  uploaded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

-- 7. Learning Progress & Assessments
create table if not exists public.activity_progress (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  content_id text not null,
  content_title text not null,
  content_type text not null,
  subject text not null,
  topic text not null,
  score integer not null check (score >= 0),
  max_score integer not null check (max_score >= 0),
  stars_earned integer not null default 0 check (stars_earned >= 0),
  completed_at timestamptz not null default now()
);

-- 8. Subscriptions & Payment Records (₦6,000 NGN base with USD display equivalent)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null check (provider in ('paystack', 'flutterwave', 'stripe', 'manual')),
  provider_reference text unique,
  amount_ngn integer not null default 6000,
  display_usd numeric(10, 2) not null default 4.00,
  status text not null default 'pending' check (status in ('pending', 'active', 'cancelled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

-- 9. Teacher Studio Audit Log
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  target_id text,
  target_title text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.child_profiles enable row level security;
alter table public.curricula enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.learning_content enable row level security;
alter table public.media_assets enable row level security;
alter table public.activity_progress enable row level security;
alter table public.subscriptions enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: parents only see and update their own profile
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Admin users: only the user themselves can check if they are an owner; NO client writes!
create policy "Users can check own admin status"
  on public.admin_users for select using (auth.uid() = user_id);

-- Child profiles: strictly scoped to the parent
create policy "Parents can view own children"
  on public.child_profiles for select using (auth.uid() = parent_id);
create policy "Parents can add own children"
  on public.child_profiles for insert with check (auth.uid() = parent_id);
create policy "Parents can update own children"
  on public.child_profiles for update using (auth.uid() = parent_id);
create policy "Parents can delete own children"
  on public.child_profiles for delete using (auth.uid() = parent_id);

-- Activity progress: strictly scoped to children owned by auth.uid()
create policy "Parents can view own children progress"
  on public.activity_progress for select
  using (
    exists (
      select 1 from public.child_profiles c
      where c.id = activity_progress.child_id and c.parent_id = auth.uid()
    )
  );
create policy "Parents can record own children progress"
  on public.activity_progress for insert
  with check (
    exists (
      select 1 from public.child_profiles c
      where c.id = activity_progress.child_id and c.parent_id = auth.uid()
    )
  );

-- Learning content: published items readable by authenticated families; ALL CRUD by owner only
create policy "Anyone can read published learning content"
  on public.learning_content for select
  using (status = 'published' or public.is_owner());
create policy "Only owner can insert learning content"
  on public.learning_content for insert
  with check (public.is_owner());
create policy "Only owner can update learning content"
  on public.learning_content for update
  using (public.is_owner());
create policy "Only owner can delete learning content"
  on public.learning_content for delete
  using (public.is_owner());

-- Curricula / Subjects / Topics: readable by all, editable only by owner
create policy "Curricula readable" on public.curricula for select using (true);
create policy "Owner manages curricula" on public.curricula for all using (public.is_owner());
create policy "Subjects readable" on public.subjects for select using (true);
create policy "Owner manages subjects" on public.subjects for all using (public.is_owner());
create policy "Topics readable" on public.topics for select using (true);
create policy "Owner manages topics" on public.topics for all using (public.is_owner());

-- Media assets: owner manages; published assets readable
create policy "Media readable" on public.media_assets for select using (true);
create policy "Owner manages media" on public.media_assets for all using (public.is_owner());

-- Subscriptions: parent sees own; owner sees all
create policy "Parents view own subscriptions"
  on public.subscriptions for select using (auth.uid() = parent_id or public.is_owner());

-- Audit logs: owner only
create policy "Owner manages audit logs"
  on public.audit_logs for all using (public.is_owner());

-- Seed default curricula taxonomy
insert into public.curricula (id, name, class_levels, terms) values
  ('nigerian', 'Nigerian Curriculum', array['Nursery 1', 'Nursery 2', 'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'], array['Term 1', 'Term 2', 'Term 3']),
  ('british', 'British Curriculum', array['EYFS', 'Reception', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6'], array['Autumn Term', 'Spring Term', 'Summer Term'])
on conflict (id) do nothing;
