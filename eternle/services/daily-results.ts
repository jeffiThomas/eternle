import { supabase } from '@/lib/supabase';

export type DailyResultMode = 'dailyTrivia' | 'eternle';

export type DailyResultRow = {
  id: string;
  mode: DailyResultMode;
  day_key: string;
  device_id: string;
  display_name: string;
  score: number | null;
  total: number | null;
  accuracy: number | null;
  duration_ms: number | null;
  attempts_used: number | null;
  created_at: string;
};

export async function submitDailyResult(input: {
  mode: DailyResultMode;
  dayKey: string;
  deviceId: string;
  displayName: string;
  score?: number | null;
  total?: number | null;
  accuracy?: number | null;
  durationMs?: number | null;
  attemptsUsed?: number | null;
}) {
  const row = {
    mode: input.mode,
    day_key: input.dayKey,
    device_id: input.deviceId,
    display_name: input.displayName,
    score: input.score ?? null,
    total: input.total ?? null,
    accuracy: input.accuracy ?? null,
    duration_ms: input.durationMs ?? null,
    attempts_used: input.attemptsUsed ?? null,
  };

  const { error } = await supabase
    .from('daily_results')
    .upsert(row, { onConflict: 'mode,day_key,device_id' });

  if (error) throw error;
}

export async function fetchDailyLeaderboard(input: { mode: DailyResultMode; dayKey: string; limit?: number }) {
  const limit = input.limit ?? 50;
  const { data, error } = await supabase
    .from('daily_results')
    .select('*')
    .eq('mode', input.mode)
    .eq('day_key', input.dayKey)
    .order('score', { ascending: false, nullsFirst: false })
    .order('duration_ms', { ascending: true, nullsFirst: false })
    .order('attempts_used', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as DailyResultRow[];
}

