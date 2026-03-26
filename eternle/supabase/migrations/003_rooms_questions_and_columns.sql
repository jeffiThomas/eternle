-- Run in Supabase SQL Editor if you see:
-- "Could not find the 'questions' column of 'rooms' in the schema cache"
--
-- Your `rooms` table was likely created before these columns existed.
-- After running, wait ~1 minute or use Dashboard → Settings → API → reload if available.

alter table public.rooms add column if not exists questions jsonb not null default '[]'::jsonb;
alter table public.rooms add column if not exists current_question_index int not null default 0;
alter table public.rooms add column if not exists settings jsonb not null default '{"questionsPerGame": 5}'::jsonb;
alter table public.rooms add column if not exists updated_at timestamptz not null default now();

-- If `status` or other columns are also missing, recreate is harder; this fixes the common start-game error.
