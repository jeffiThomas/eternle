-- Run this in Supabase → SQL Editor (once), then enable Realtime on `rooms` and `room_players`
-- in Dashboard → Database → Replication.

-- Players (if you do not already have this table)
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.players (id) on delete cascade,
  short_code text,
  status text not null default 'waiting'
    check (status in ('waiting', 'inProgress', 'finished')),
  settings jsonb not null default '{"questionsPerGame": 5}'::jsonb,
  current_question_index int not null default 0,
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists rooms_short_code_unique on public.rooms (short_code)
  where short_code is not null;

create table if not exists public.room_players (
  room_id uuid not null references public.rooms (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  display_name text not null,
  score int not null default 0,
  joined_at timestamptz not null default now(),
  primary key (room_id, player_id)
);

create index if not exists room_players_room_id_idx on public.room_players (room_id);

-- Dev-friendly RLS: replace with stricter policies before production
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;

drop policy if exists "rooms_all_anon" on public.rooms;
create policy "rooms_all_anon" on public.rooms
  for all using (true) with check (true);

drop policy if exists "room_players_all_anon" on public.room_players;
create policy "room_players_all_anon" on public.room_players
  for all using (true) with check (true);

-- Daily results leaderboard (dev-friendly)
create table if not exists public.daily_results (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('dailyTrivia', 'eternle')),
  day_key text not null,
  device_id text not null,
  display_name text not null,
  score int,
  total int,
  accuracy int,
  duration_ms int,
  attempts_used int,
  created_at timestamptz not null default now()
);

create unique index if not exists daily_results_unique_per_day
  on public.daily_results (mode, day_key, device_id);

create index if not exists daily_results_day_idx
  on public.daily_results (mode, day_key);

alter table public.daily_results enable row level security;

drop policy if exists "daily_results_all_anon" on public.daily_results;
create policy "daily_results_all_anon" on public.daily_results
  for all using (true) with check (true);

-- Content management tables for trivia + daily word
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options jsonb not null,
  correct_index int not null check (correct_index between 0 and 3),
  category text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  bible_reference text,
  bible_text text,
  verse_text text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint questions_options_len check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4)
);

create index if not exists questions_active_idx on public.questions (active);
create index if not exists questions_category_idx on public.questions (category);
create index if not exists questions_difficulty_idx on public.questions (difficulty);

create table if not exists public.daily_words (
  id uuid primary key default gen_random_uuid(),
  word text not null unique,
  is_answer boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_words_word_format check (word ~ '^[a-z]{5}$')
);

create index if not exists daily_words_active_idx on public.daily_words (active, is_answer);

create table if not exists public.daily_word_assignments (
  day_key text primary key,
  word_id uuid not null references public.daily_words (id),
  word_snapshot text not null check (word_snapshot ~ '^[a-z]{5}$'),
  created_at timestamptz not null default now(),
  constraint daily_word_assignments_day_key_format check (day_key ~ '^\d{4}-\d{2}-\d{2}$')
);

alter table public.questions enable row level security;
alter table public.daily_words enable row level security;
alter table public.daily_word_assignments enable row level security;

drop policy if exists "questions_all_anon" on public.questions;
create policy "questions_all_anon" on public.questions
  for all using (true) with check (true);

drop policy if exists "daily_words_all_anon" on public.daily_words;
create policy "daily_words_all_anon" on public.daily_words
  for all using (true) with check (true);

drop policy if exists "daily_word_assignments_all_anon" on public.daily_word_assignments;
create policy "daily_word_assignments_all_anon" on public.daily_word_assignments
  for all using (true) with check (true);

-- Realtime (ignore errors if tables are already in the publication)
do $$
begin
  alter publication supabase_realtime add table public.rooms;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.room_players;
exception
  when duplicate_object then null;
end $$;
