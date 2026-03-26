-- Content management tables for trivia + daily words.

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

