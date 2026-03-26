-- Run once in Supabase SQL Editor (adds short join codes for rooms)

alter table public.rooms add column if not exists short_code text;

create unique index if not exists rooms_short_code_unique on public.rooms (short_code)
  where short_code is not null;

-- Optional: backfill old rows that have null short_code (6 chars each)
-- You can skip this if you only use new rooms after this migration.
