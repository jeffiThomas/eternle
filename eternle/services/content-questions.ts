import { questions as localQuestions, type Question } from '@/constants/questions';
import { supabase } from '@/lib/supabase';

type QuestionRow = {
  question: string;
  options: unknown;
  correct_index: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  bible_reference: string | null;
  bible_text: string | null;
  verse_text: string | null;
};

function isValidOptions(input: unknown): input is string[] {
  return Array.isArray(input) && input.length === 4 && input.every((item) => typeof item === 'string');
}

function mapRow(row: QuestionRow): Question | null {
  if (!row.question || !row.category) return null;
  if (!isValidOptions(row.options)) return null;
  if (row.correct_index < 0 || row.correct_index > 3) return null;

  return {
    question: row.question,
    options: row.options,
    correctIndex: row.correct_index,
    category: row.category,
    difficulty: row.difficulty,
    bible:
      row.bible_reference || row.bible_text || row.verse_text
        ? {
            reference: row.bible_reference ?? '',
            text: row.bible_text ?? '',
            verseText: row.verse_text ?? undefined,
          }
        : undefined,
  };
}

export async function fetchActiveQuestions(): Promise<Question[]> {
  const { data, error } = await supabase
    .from('questions')
    .select(
      'question, options, correct_index, category, difficulty, bible_reference, bible_text, verse_text',
    )
    .eq('active', true)
    .order('created_at', { ascending: true });

  if (error) return localQuestions;
  const mapped = (data ?? [])
    .map((row) => mapRow(row as QuestionRow))
    .filter((row): row is Question => row !== null);

  return mapped.length > 0 ? mapped : localQuestions;
}

