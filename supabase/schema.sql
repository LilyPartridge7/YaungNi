-- YAUNG NI (ရောင်နီ) — Supabase Database & Auth Schema
-- Run this once in your Supabase Dashboard -> SQL Editor

-- 1. Community Creations (Public read; Authenticated users with Email+Password can post their own)
create table if not exists public.creations (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  creator_name text not null,
  title text not null,
  title_my text not null,
  category text not null default 'Baking',
  price_or_tag text not null default '12,000 MMK',
  caption text not null default '',
  emoji text not null default '🧁',
  created_at timestamptz not null default now()
);

-- 2. Remote SME Micro-Jobs
create table if not exists public.jobs (
  id text primary key,
  title text not null,
  title_my text not null,
  employer text not null,
  employer_type text not null default 'women_owned_sme',
  verification_label text not null default 'Sample Women-Owned SME',
  screening_status text not null default 'screening_passed',
  screening_label text not null default 'Screening Passed',
  schedule text not null,
  work_type text not null default 'remote',
  device_required text not null default 'smartphone',
  stated_pay text not null,
  duties text not null,
  required_skill_ids text[] not null default '{}',
  is_sample_listing boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Bloom Book (Skill Passport Entries)
create table if not exists public.skill_passport_entries (
  id text primary key,
  learner_name text not null default 'Ma Aye (Demo)',
  skill_id text not null,
  task_title text not null,
  task_title_my text not null,
  submitted_sample text not null,
  score integer not null,
  passed boolean not null default true,
  rubric jsonb not null default '[]'::jsonb,
  strengths text[] not null default '{}',
  improvement_tip text not null default '',
  evidence_label text not null default 'AI-assessed practice evidence',
  assessed_at text not null,
  source text not null default 'demo_fallback',
  created_at timestamptz not null default now()
);

-- 4. Simulated Job Applications
create table if not exists public.applications (
  id text primary key,
  learner_name text not null default 'Ma Aye (Demo)',
  job_id text not null,
  job_title text not null,
  employer text not null,
  shared_skill_ids text[] not null default '{}',
  coverage_percent integer not null default 0,
  submitted_at text not null,
  is_simulated boolean not null default true,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on all public tables
alter table public.creations enable row level security;
alter table public.jobs enable row level security;
alter table public.skill_passport_entries enable row level security;
alter table public.applications enable row level security;

-- Creations: Anyone can view; ONLY signed-in users can insert/delete their own posts
drop policy if exists "Public can read creations" on public.creations;
create policy "Public can read creations" on public.creations
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated users can post own creations" on public.creations;
create policy "Authenticated users can post own creations" on public.creations
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own creations" on public.creations;
create policy "Users can delete own creations" on public.creations
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Jobs, Passport & Applications: Open for frictionless hackathon demo browsing/practice
drop policy if exists "Allow public read jobs" on public.jobs;
create policy "Allow public read jobs" on public.jobs
  for select to anon, authenticated using (true);

drop policy if exists "Allow public insert jobs" on public.jobs;
create policy "Allow public insert jobs" on public.jobs
  for insert to anon, authenticated with check (true);

drop policy if exists "Allow public read passport" on public.skill_passport_entries;
create policy "Allow public read passport" on public.skill_passport_entries
  for select to anon, authenticated using (true);

drop policy if exists "Allow public insert passport" on public.skill_passport_entries;
create policy "Allow public insert passport" on public.skill_passport_entries
  for insert to anon, authenticated with check (true);

drop policy if exists "Allow public read applications" on public.applications;
create policy "Allow public read applications" on public.applications
  for select to anon, authenticated using (true);

drop policy if exists "Allow public insert applications" on public.applications;
create policy "Allow public insert applications" on public.applications
  for insert to anon, authenticated with check (true);
