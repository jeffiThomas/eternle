-- Daily results leaderboard (dev-friendly; tighten RLS before production)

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

