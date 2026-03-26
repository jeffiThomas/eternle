import { FAITH_WORDS } from '@/lib/daily-faith-word';
import { supabase } from '@/lib/supabase';

type DailyWordRow = {
  id: string;
  word: string;
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFiveLetterWord(word: string): boolean {
  return /^[a-z]{5}$/.test(word);
}

export async function fetchActiveWordList(): Promise<string[]> {
  const { data, error } = await supabase
    .from('daily_words')
    .select('word')
    .eq('active', true)
    .order('word', { ascending: true });

  if (error) return [...new Set(FAITH_WORDS)];
  const words = (data ?? [])
    .map((row) => String((row as { word: string }).word).toLowerCase())
    .filter(isFiveLetterWord);
  const unique = [...new Set(words)];
  return unique.length > 0 ? unique : [...new Set(FAITH_WORDS)];
}

export async function fetchAnswerWords(): Promise<DailyWordRow[]> {
  const { data, error } = await supabase
    .from('daily_words')
    .select('id, word')
    .eq('active', true)
    .eq('is_answer', true)
    .order('word', { ascending: true });

  if (error) {
    return [...new Set(FAITH_WORDS)].map((word) => ({ id: word, word }));
  }

  const rows = (data ?? [])
    .map((row) => ({ id: String((row as { id: string }).id), word: String((row as { word: string }).word).toLowerCase() }))
    .filter((row) => isFiveLetterWord(row.word));

  return rows.length > 0 ? rows : [...new Set(FAITH_WORDS)].map((word) => ({ id: word, word }));
}

export async function getOrCreateDailyWordAssignment(dayKey: string): Promise<string | null> {
  const existing = await supabase
    .from('daily_word_assignments')
    .select('word_snapshot')
    .eq('day_key', dayKey)
    .maybeSingle();

  if (!existing.error && existing.data?.word_snapshot) {
    return existing.data.word_snapshot;
  }

  const answerPool = await fetchAnswerWords();
  if (answerPool.length === 0) return null;

  const idx = hashString(`faith-word:${dayKey}`) % answerPool.length;
  const selected = answerPool[idx];

  const { error: insertError } = await supabase.from('daily_word_assignments').insert({
    day_key: dayKey,
    word_id: selected.id,
    word_snapshot: selected.word,
  });

  if (insertError) {
    const raceWinner = await supabase
      .from('daily_word_assignments')
      .select('word_snapshot')
      .eq('day_key', dayKey)
      .maybeSingle();
    if (!raceWinner.error && raceWinner.data?.word_snapshot) return raceWinner.data.word_snapshot;
    return selected.word;
  }

  return selected.word;
}

